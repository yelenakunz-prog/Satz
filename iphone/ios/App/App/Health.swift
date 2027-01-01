import Foundation
import Capacitor
import CoreLocation
import HealthKit

/// Liest Apple Health für Satz. Es wird nichts hineingeschrieben.
/// Die Einordnung der Werte passiert in health.js mit demselben Code wie beim Import in der Web-App.
@objc(SatzHealth)
public class SatzHealth: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "SatzHealth"
    public let jsName = "SatzHealth"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "available", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "connect", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "read", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "route", returnType: CAPPluginReturnPromise)
    ]

    private let store = HKHealthStore()

    /// Ein Tageswert: Summe bei Mengen, sonst Mittel oder letzter Wert des Tages.
    private struct Daily {
        let name: String
        let type: HKQuantityType
        let unit: HKUnit
        let label: String
        var latest = false
    }

    private static let perMinute = HKUnit.count().unitDivided(by: .minute())

    private lazy var daily: [Daily] = {
        let glucose = HKUnit.moleUnit(with: .milli, molarMass: HKUnitMolarMassBloodGlucose).unitDivided(by: .liter())
        let speed = HKUnit.meterUnit(with: .kilo).unitDivided(by: .hour())
        let oxygen = HKUnit.literUnit(with: .milli).unitDivided(by: HKUnit.gramUnit(with: .kilo).unitMultiplied(by: .minute()))
        let sound = HKUnit.decibelAWeightedSoundPressureLevel()
        var list = [
            Daily(name: "StepCount", type: HKQuantityType(.stepCount), unit: .count(), label: "count"),
            Daily(name: "ActiveEnergyBurned", type: HKQuantityType(.activeEnergyBurned), unit: .kilocalorie(), label: "kcal"),
            Daily(name: "BasalEnergyBurned", type: HKQuantityType(.basalEnergyBurned), unit: .kilocalorie(), label: "kcal"),
            Daily(name: "AppleExerciseTime", type: HKQuantityType(.appleExerciseTime), unit: .minute(), label: "min"),
            Daily(name: "FlightsClimbed", type: HKQuantityType(.flightsClimbed), unit: .count(), label: "count"),
            Daily(name: "DistanceWalkingRunning", type: HKQuantityType(.distanceWalkingRunning), unit: .meter(), label: "m"),
            Daily(name: "DietaryWater", type: HKQuantityType(.dietaryWater), unit: .literUnit(with: .milli), label: "mL"),
            Daily(name: "DietaryCaffeine", type: HKQuantityType(.dietaryCaffeine), unit: .gramUnit(with: .milli), label: "mg"),
            Daily(name: "RestingHeartRate", type: HKQuantityType(.restingHeartRate), unit: SatzHealth.perMinute, label: "count/min", latest: true),
            Daily(name: "WalkingHeartRateAverage", type: HKQuantityType(.walkingHeartRateAverage), unit: SatzHealth.perMinute, label: "count/min", latest: true),
            Daily(name: "HeartRateVariabilitySDNN", type: HKQuantityType(.heartRateVariabilitySDNN), unit: .secondUnit(with: .milli), label: "ms"),
            Daily(name: "HeartRateRecoveryOneMinute", type: HKQuantityType(.heartRateRecoveryOneMinute), unit: SatzHealth.perMinute, label: "count/min"),
            Daily(name: "RespiratoryRate", type: HKQuantityType(.respiratoryRate), unit: SatzHealth.perMinute, label: "count/min"),
            Daily(name: "OxygenSaturation", type: HKQuantityType(.oxygenSaturation), unit: .percent(), label: "%"),
            Daily(name: "AppleSleepingWristTemperature", type: HKQuantityType(.appleSleepingWristTemperature), unit: .degreeCelsius(), label: "degC", latest: true),
            Daily(name: "VO2Max", type: HKQuantityType(.vo2Max), unit: oxygen, label: "mL/min·kg", latest: true),
            Daily(name: "BloodPressureSystolic", type: HKQuantityType(.bloodPressureSystolic), unit: .millimeterOfMercury(), label: "mmHg"),
            Daily(name: "BloodPressureDiastolic", type: HKQuantityType(.bloodPressureDiastolic), unit: .millimeterOfMercury(), label: "mmHg"),
            Daily(name: "BloodGlucose", type: HKQuantityType(.bloodGlucose), unit: glucose, label: "mmol/L"),
            Daily(name: "BodyTemperature", type: HKQuantityType(.bodyTemperature), unit: .degreeCelsius(), label: "degC"),
            Daily(name: "WalkingSpeed", type: HKQuantityType(.walkingSpeed), unit: speed, label: "km/hr"),
            Daily(name: "AppleWalkingSteadiness", type: HKQuantityType(.appleWalkingSteadiness), unit: .percent(), label: "%", latest: true),
            Daily(name: "EnvironmentalAudioExposure", type: HKQuantityType(.environmentalAudioExposure), unit: sound, label: "dBASPL"),
            Daily(name: "HeadphoneAudioExposure", type: HKQuantityType(.headphoneAudioExposure), unit: sound, label: "dBASPL")
        ]
        if #available(iOS 17.0, *) {
            list.append(Daily(name: "TimeInDaylight", type: HKQuantityType(.timeInDaylight), unit: .minute(), label: "min"))
        }
        return list.filter { $0.type.is(compatibleWith: $0.unit) }
    }()

    private let body: [(name: String, type: HKQuantityType, unit: HKUnit, label: String)] = [
        ("BodyMass", HKQuantityType(.bodyMass), .gramUnit(with: .kilo), "kg"),
        ("BodyFatPercentage", HKQuantityType(.bodyFatPercentage), .percent(), "%"),
        ("LeanBodyMass", HKQuantityType(.leanBodyMass), .gramUnit(with: .kilo), "kg")
    ]

    private let distances: [HKQuantityType] = [
        HKQuantityType(.distanceWalkingRunning), HKQuantityType(.distanceCycling),
        HKQuantityType(.distanceSwimming), HKQuantityType(.distanceDownhillSnowSports)
    ]

    /// Lauftechnik von der Watch, als Mittel pro Lauf.
    private let running: [(key: String, type: HKQuantityType, unit: HKUnit)] = [
        ("stride", HKQuantityType(.runningStrideLength), .meter()),
        ("contact", HKQuantityType(.runningGroundContactTime), .secondUnit(with: .milli)),
        ("bounce", HKQuantityType(.runningVerticalOscillation), .meterUnit(with: .centi)),
        ("power", HKQuantityType(.runningPower), .watt())
    ]

    private let symptoms: [(name: String, type: HKCategoryType)] = [
        ("IntermenstrualBleeding", HKCategoryType(.intermenstrualBleeding)),
        ("AbdominalCramps", HKCategoryType(.abdominalCramps)),
        ("Headache", HKCategoryType(.headache)),
        ("BreastPain", HKCategoryType(.breastPain)),
        ("Bloating", HKCategoryType(.bloating)),
        ("Acne", HKCategoryType(.acne)),
        ("Fatigue", HKCategoryType(.fatigue)),
        ("AppetiteChanges", HKCategoryType(.appetiteChanges)),
        ("LowerBackPain", HKCategoryType(.lowerBackPain)),
        ("Nausea", HKCategoryType(.nausea))
    ]

    /// Anstrengung von 1 bis 10, selbst bewertet oder von der Watch geschätzt.
    private lazy var efforts: [(name: String, type: HKQuantityType)] = {
        guard #available(iOS 18.0, *) else { return [] }
        return [
            ("WorkoutEffortScore", HKQuantityType(.workoutEffortScore)),
            ("EstimatedWorkoutEffortScore", HKQuantityType(.estimatedWorkoutEffortScore))
        ]
    }()

    private var readTypes: Set<HKObjectType> {
        var all = Set<HKObjectType>()
        daily.forEach { all.insert($0.type) }
        body.forEach { all.insert($0.type) }
        distances.forEach { all.insert($0) }
        running.forEach { all.insert($0.type) }
        symptoms.forEach { all.insert($0.type) }
        efforts.forEach { all.insert($0.type) }
        all.insert(HKQuantityType(.heartRate))
        all.insert(HKCategoryType(.sleepAnalysis))
        all.insert(HKCategoryType(.menstrualFlow))
        all.insert(HKCategoryType(.mindfulSession))
        all.insert(HKCategoryType(.appleStandHour))
        all.insert(HKObjectType.workoutType())
        all.insert(HKSeriesType.workoutRoute())
        return all
    }

    // MARK: - Aufrufe aus der App

    @objc func available(_ call: CAPPluginCall) {
        call.resolve(["ok": HKHealthStore.isHealthDataAvailable()])
    }

    /// Zeigt die Freigabe von Apple. Was abgelehnt wurde, verrät iOS der App nicht.
    @objc func connect(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else {
            call.reject("Apple Health gibt es auf diesem Gerät nicht.")
            return
        }
        store.requestAuthorization(toShare: Set<HKSampleType>(), read: readTypes) { ok, error in
            if let error = error {
                call.reject(error.localizedDescription)
            } else {
                call.resolve(["ok": ok])
            }
        }
    }

    /// Alle Zeiten in Millisekunden seit 1970.
    /// from: Tageswerte, Zyklus, Achtsamkeit. sleepFrom, bodyFrom und workoutFrom dürfen abweichen.
    /// extra: nur Trainings, Anstrengung, Blutung und Symptome.
    @objc func read(_ call: CAPPluginCall) {
        guard let fromMs = call.getDouble("from") else {
            call.reject("from fehlt")
            return
        }
        let now = Date()
        let from = Calendar.current.startOfDay(for: Date(timeIntervalSince1970: fromMs / 1000))
        func date(_ key: String) -> Date {
            guard let ms = call.getDouble(key) else { return from }
            return Date(timeIntervalSince1970: ms / 1000)
        }
        let box = Box()
        let group = DispatchGroup()

        samples(HKObjectType.workoutType(), from: date("workoutFrom"), to: now, box: box, group: group, into: .workouts) { sample in
            guard let w = sample as? HKWorkout else { return nil }
            return self.row(w)
        }
        samples(HKCategoryType(.menstrualFlow), from: from, to: now, box: box, group: group) { sample in
            guard let s = sample as? HKCategorySample else { return nil }
            return self.row(s, name: "MenstrualFlow", value: Double(s.value), unit: "")
        }
        for item in symptoms {
            samples(item.type, from: from, to: now, box: box, group: group) { sample in
                guard let s = sample as? HKCategorySample else { return nil }
                return self.row(s, name: item.name, value: Double(s.value), unit: "")
            }
        }
        if #available(iOS 18.0, *) {
            for item in efforts {
                samples(item.type, from: from, to: now, box: box, group: group) { sample in
                    guard let s = sample as? HKQuantitySample, s.quantity.is(compatibleWith: .appleEffortScore()) else { return nil }
                    return self.row(s, name: item.name, value: s.quantity.doubleValue(for: .appleEffortScore()), unit: "")
                }
            }
        }
        if call.getBool("extra") != true { readBasics(from: from, to: now, date: date, box: box, group: group) }

        group.notify(queue: .global(qos: .userInitiated)) {
            call.resolve(box.result)
        }
    }

    private func readBasics(from: Date, to now: Date, date: (String) -> Date, box: Box, group: DispatchGroup) {
        for item in daily { readDaily(item, from: from, to: now, box: box, group: group) }
        for item in body {
            samples(item.type, from: date("bodyFrom"), to: now, box: box, group: group) { sample in
                guard let s = sample as? HKQuantitySample, s.quantity.is(compatibleWith: item.unit) else { return nil }
                return self.row(s, name: item.name, value: s.quantity.doubleValue(for: item.unit), unit: item.label)
            }
        }
        samples(HKCategoryType(.sleepAnalysis), from: date("sleepFrom"), to: now, box: box, group: group) { sample in
            guard let s = sample as? HKCategorySample else { return nil }
            return self.row(s, name: "SleepAnalysis", value: Double(s.value), unit: "")
        }
        samples(HKCategoryType(.mindfulSession), from: from, to: now, box: box, group: group) { sample in
            self.row(sample, name: "MindfulSession", value: 0, unit: "")
        }
        samples(HKCategoryType(.appleStandHour), from: from, to: now, box: box, group: group) { sample in
            guard let s = sample as? HKCategorySample, s.value == HKCategoryValueAppleStandHour.stood.rawValue else { return nil }
            return self.row(s, name: "AppleStandHour", value: 0, unit: "")
        }
        readWatch(box: box, group: group)
    }

    /// GPS-Punkte eines Trainings: [Breite, Länge, Höhe, Zeit in ms]
    @objc func route(_ call: CAPPluginCall) {
        guard let text = call.getString("id"), let id = UUID(uuidString: text) else {
            call.reject("id fehlt")
            return
        }
        let find = HKSampleQuery(
            sampleType: HKObjectType.workoutType(), predicate: HKQuery.predicateForObject(with: id),
            limit: 1, sortDescriptors: nil
        ) { _, found, error in
            guard let workout = found?.first as? HKWorkout else {
                if let error = error { call.reject(error.localizedDescription) } else { call.resolve(["pts": [[Double]]()]) }
                return
            }
            let routes = HKSampleQuery(
                sampleType: HKSeriesType.workoutRoute(), predicate: HKQuery.predicateForObjects(from: workout),
                limit: HKObjectQueryNoLimit, sortDescriptors: nil
            ) { _, parts, error in
                if let error = error {
                    call.reject(error.localizedDescription)
                    return
                }
                let box = Box()
                let group = DispatchGroup()
                for part in (parts ?? []).compactMap({ $0 as? HKWorkoutRoute }) {
                    group.enter()
                    var open = true
                    let query = HKWorkoutRouteQuery(route: part) { _, locations, done, error in
                        box.add((locations ?? []).map { l in
                            [l.coordinate.latitude, l.coordinate.longitude, l.altitude, l.timestamp.timeIntervalSince1970 * 1000]
                        })
                        if open, done || error != nil {
                            open = false
                            group.leave()
                        }
                    }
                    self.store.execute(query)
                }
                group.notify(queue: .global(qos: .userInitiated)) {
                    call.resolve(["pts": box.allPoints])
                }
            }
            self.store.execute(routes)
        }
        store.execute(find)
    }

    // MARK: - Abfragen

    private func readDaily(_ item: Daily, from: Date, to: Date, box: Box, group: DispatchGroup) {
        let sum = item.type.aggregationStyle == .cumulative
        let options: HKStatisticsOptions = sum ? .cumulativeSum : (item.latest ? .mostRecent : .discreteAverage)
        let query = HKStatisticsCollectionQuery(
            quantityType: item.type,
            quantitySamplePredicate: HKQuery.predicateForSamples(withStart: from, end: to, options: .strictStartDate),
            options: options, anchorDate: from, intervalComponents: DateComponents(day: 1)
        )
        group.enter()
        query.initialResultsHandler = { _, collection, error in
            var rows: [[String: Any]] = []
            collection?.enumerateStatistics(from: from, to: to) { day, _ in
                let quantity = sum ? day.sumQuantity() : (item.latest ? day.mostRecentQuantity() : day.averageQuantity())
                guard let value = quantity?.doubleValue(for: item.unit), value.isFinite else { return }
                rows.append(["n": item.name, "s": Self.ms(day.startDate), "v": value, "u": item.label])
            }
            box.add(rows, to: .days)
            box.note(error, item.name)
            group.leave()
        }
        store.execute(query)
    }

    private func samples(
        _ type: HKSampleType, from: Date, to: Date, box: Box, group: DispatchGroup,
        into part: Box.Part = .samples, map: @escaping (HKSample) -> [String: Any]?
    ) {
        group.enter()
        let query = HKSampleQuery(
            sampleType: type, predicate: HKQuery.predicateForSamples(withStart: from, end: to, options: []),
            limit: HKObjectQueryNoLimit,
            sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: true)]
        ) { _, found, error in
            box.add((found ?? []).compactMap(map), to: part)
            box.note(error, type.identifier)
            group.leave()
        }
        store.execute(query)
    }

    /// Letzter Puls von der Apple Watch. Zeigt, ob überhaupt noch Werte ankommen.
    private func readWatch(box: Box, group: DispatchGroup) {
        group.enter()
        let query = HKSampleQuery(
            sampleType: HKQuantityType(.heartRate),
            predicate: HKQuery.predicateForObjects(withDeviceProperty: HKDevicePropertyKeyModel, allowedValues: ["Watch"]),
            limit: 1, sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierStartDate, ascending: false)]
        ) { _, found, _ in
            if let last = found?.first {
                box.watch = ["t": Self.ms(last.startDate), "n": last.sourceRevision.source.name]
            }
            group.leave()
        }
        store.execute(query)
    }

    // MARK: - Zeilen für health.js

    private static func ms(_ date: Date) -> Double { (date.timeIntervalSince1970 * 1000).rounded() }

    private func row(_ sample: HKSample, name: String, value: Double, unit: String) -> [String: Any] {
        [
            "id": sample.uuid.uuidString, "n": name, "v": value, "u": unit,
            "s": Self.ms(sample.startDate), "e": Self.ms(sample.endDate), "src": sample.sourceRevision.source.name
        ]
    }

    private func row(_ w: HKWorkout) -> [String: Any]? {
        guard let name = Self.activity(w.workoutActivityType) else { return nil }
        var out: [String: Any] = [
            "id": w.uuid.uuidString, "ty": name, "s": Self.ms(w.startDate), "e": Self.ms(w.endDate),
            "dur": w.duration, "src": w.sourceRevision.source.name
        ]
        var meters = distances.compactMap { w.statistics(for: $0)?.sumQuantity()?.doubleValue(for: .meter()) }.max() ?? 0
        if meters == 0 { meters = w.totalDistance?.doubleValue(for: .meter()) ?? 0 }
        if meters > 0 { out["km"] = meters / 1000 }
        if let energy = w.statistics(for: HKQuantityType(.activeEnergyBurned))?.sumQuantity() {
            out["kcal"] = energy.doubleValue(for: .kilocalorie())
        }
        if let heart = w.statistics(for: HKQuantityType(.heartRate)) {
            if let average = heart.averageQuantity() { out["hr"] = average.doubleValue(for: Self.perMinute) }
            if let maximum = heart.maximumQuantity() { out["hrmax"] = maximum.doubleValue(for: Self.perMinute) }
        }
        if w.workoutActivityType == .running {
            for item in running {
                guard let average = w.statistics(for: item.type)?.averageQuantity(), average.is(compatibleWith: item.unit) else { continue }
                out[item.key] = average.doubleValue(for: item.unit)
            }
        }
        return out
    }

    /// Gleiche Namen wie im Export von Apple Health.
    private static func activity(_ type: HKWorkoutActivityType) -> String? {
        switch type {
        case .running: return "Running"
        case .swimming: return "Swimming"
        case .downhillSkiing: return "DownhillSkiing"
        case .snowboarding: return "Snowboarding"
        case .hiking: return "Hiking"
        case .walking: return "Walking"
        case .cycling: return "Cycling"
        case .crossCountrySkiing: return "CrossCountrySkiing"
        case .climbing: return "Climbing"
        case .yoga: return "Yoga"
        case .soccer: return "Soccer"
        case .tennis: return "Tennis"
        case .traditionalStrengthTraining: return "TraditionalStrengthTraining"
        case .functionalStrengthTraining: return "FunctionalStrengthTraining"
        case .highIntensityIntervalTraining: return "HighIntensityIntervalTraining"
        case .crossTraining: return "CrossTraining"
        case .coreTraining: return "CoreTraining"
        default: return nil
        }
    }
}

/// Sammelt die Antworten der Abfragen. Sie kommen gleichzeitig aus mehreren Threads.
private final class Box: @unchecked Sendable {
    enum Part { case days, samples, workouts }

    private let lock = NSLock()
    private var days: [[String: Any]] = []
    private var samples: [[String: Any]] = []
    private var workouts: [[String: Any]] = []
    private var points: [[Double]] = []
    private var errors: [String] = []
    private var watchInfo: [String: Any]?

    private func locked<T>(_ work: () -> T) -> T {
        lock.lock()
        defer { lock.unlock() }
        return work()
    }

    func add(_ rows: [[String: Any]], to part: Part) {
        locked {
            switch part {
            case .days: days += rows
            case .samples: samples += rows
            case .workouts: workouts += rows
            }
        }
    }

    func add(_ more: [[Double]]) { locked { points += more } }

    /// "Keine Daten" ist kein Fehler, sondern der Normalfall bei leeren Werten.
    func note(_ error: Error?, _ name: String) {
        guard let error = error else { return }
        if let health = error as? HKError, health.code == .errorNoData { return }
        locked { errors.append(name + ": " + error.localizedDescription) }
    }

    var watch: [String: Any]? {
        get { locked { watchInfo } }
        set { locked { watchInfo = newValue } }
    }

    var allPoints: [[Double]] { locked { points } }

    var result: [String: Any] {
        locked {
            var out: [String: Any] = ["days": days, "samples": samples, "workouts": workouts, "errors": errors]
            if let info = watchInfo { out["watch"] = info }
            return out
        }
    }
}
