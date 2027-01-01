import Foundation
import Capacitor
import CoreLocation

/// GPS für Aufzeichnungen, auch bei gesperrtem iPhone.
/// Jeder Punkt wird gezählt, im Speicher gehalten und sofort in eine Datei geschrieben. Die App holt sich die
/// Punkte ab, sobald sie wieder sichtbar ist. So geht nichts verloren, wenn iOS die Web-Ansicht anhält oder die App beendet.
@objc(SatzTrack)
public class SatzTrack: CAPPlugin, CAPBridgedPlugin, CLLocationManagerDelegate {
    public let identifier = "SatzTrack"
    public let jsName = "SatzTrack"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "start", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "since", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "here", returnType: CAPPluginReturnPromise)
    ]

    // Alles unten wird nur auf dem Haupt-Thread benutzt.
    private var manager: CLLocationManager?
    private var active = false
    private var startedAt = Date()
    private var points: [[Double]] = []
    private var loaded = false
    private var file: FileHandle?
    private var problem = ""
    private var oneShots: [OneShot] = []

    /// Platzhalter für "Höhe unbekannt", weil JSON kein NaN kennt.
    private static let noAltitude = -9999.0

    private static let url: URL = {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
        return base.appendingPathComponent("satz-strecke.csv")
    }()

    // MARK: - Aufrufe aus der App

    /// keep: an eine unterbrochene Aufzeichnung anhängen, statt neu zu beginnen.
    @objc func start(_ call: CAPPluginCall) {
        let keep = call.getBool("keep") ?? false
        DispatchQueue.main.async {
            if !self.active {
                if keep { self.load() } else { self.clear() }
                self.openFile()
                self.begin()
            }
            call.resolve(["seq": self.points.count, "error": self.problem])
        }
    }

    /// Punkte nach der Nummer seq: [Breite, Länge, Höhe, Zeit in ms, Genauigkeit]
    @objc func since(_ call: CAPPluginCall) {
        let seq = call.getInt("seq") ?? 0
        DispatchQueue.main.async {
            self.load()
            let from = min(max(seq, 0), self.points.count)
            call.resolve([
                "pts": Array(self.points[from...]), "seq": self.points.count,
                "active": self.active, "error": self.problem
            ])
        }
    }

    @objc func stop(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.manager?.stopUpdatingLocation()
            self.manager?.delegate = nil
            self.manager = nil
            self.active = false
            self.clear()
            call.resolve()
        }
    }

    /// Ein einzelner Standort, zum Beispiel für die Karte vor dem Start.
    @objc func here(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            if self.active, let last = self.points.last, Date().timeIntervalSince1970 * 1000 - last[3] < 15_000 {
                call.resolve(["p": last])
                return
            }
            let shot = OneShot()
            self.oneShots.append(shot)
            shot.run { [weak self, weak shot] location, error in
                if let location = location {
                    call.resolve(["p": Self.row(location)])
                } else {
                    call.reject(error, error)
                }
                self?.oneShots.removeAll { $0 === shot }
            }
        }
    }

    // MARK: - GPS

    private func begin() {
        let gps = CLLocationManager()
        gps.delegate = self
        gps.desiredAccuracy = kCLLocationAccuracyBest
        gps.distanceFilter = kCLDistanceFilterNone
        gps.activityType = .fitness
        gps.pausesLocationUpdatesAutomatically = false
        let modes = Bundle.main.object(forInfoDictionaryKey: "UIBackgroundModes") as? [String] ?? []
        if modes.contains("location") {
            gps.allowsBackgroundLocationUpdates = true
            gps.showsBackgroundLocationIndicator = true
        }
        manager = gps
        active = true
        problem = ""
        startedAt = Date()
        // Ohne bisherige Antwort fragt iOS jetzt. Gestartet wird in locationManagerDidChangeAuthorization.
        if gps.authorizationStatus == .notDetermined { gps.requestWhenInUseAuthorization() }
    }

    public func locationManagerDidChangeAuthorization(_ gps: CLLocationManager) {
        guard active else { return }
        switch gps.authorizationStatus {
        case .authorizedWhenInUse, .authorizedAlways:
            problem = ""
            if gps.accuracyAuthorization == .reducedAccuracy {
                gps.requestTemporaryFullAccuracyAuthorization(withPurposeKey: "Strecke")
            }
            gps.startUpdatingLocation()
        case .denied, .restricted:
            problem = "denied"
        default:
            break
        }
    }

    public func locationManager(_ gps: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard active else { return }
        for location in locations where location.horizontalAccuracy >= 0 && location.timestamp > startedAt.addingTimeInterval(-3) {
            let row = Self.row(location)
            points.append(row)
            write(row)
        }
        if problem != "denied" { problem = "" }
    }

    public func locationManager(_ gps: CLLocationManager, didFailWithError error: Error) {
        // Kurz kein Signal ist normal, iOS versucht es selbst weiter.
        if let code = (error as? CLError)?.code, code == .denied { problem = "denied" } else { problem = "signal" }
    }

    fileprivate static func row(_ l: CLLocation) -> [Double] {
        [
            l.coordinate.latitude, l.coordinate.longitude, l.verticalAccuracy > 0 ? l.altitude : noAltitude,
            (l.timestamp.timeIntervalSince1970 * 1000).rounded(), l.horizontalAccuracy
        ]
    }

    // MARK: - Datei

    private func clear() {
        try? file?.close()
        file = nil
        points = []
        loaded = true
        try? FileManager.default.removeItem(at: Self.url)
    }

    private func load() {
        guard !loaded else { return }
        loaded = true
        guard let text = try? String(contentsOf: Self.url, encoding: .utf8) else { return }
        points = text.split(separator: "\n").compactMap { line in
            let row = line.split(separator: ",").compactMap { Double($0) }
            return row.count == 5 && row.allSatisfy { $0.isFinite } ? row : nil
        }
    }

    private func openFile() {
        let files = FileManager.default
        try? files.createDirectory(at: Self.url.deletingLastPathComponent(), withIntermediateDirectories: true)
        if !files.fileExists(atPath: Self.url.path) {
            // Auch bei gesperrtem iPhone beschreibbar, ohne iCloud-Backup
            files.createFile(atPath: Self.url.path, contents: nil, attributes: [.protectionKey: FileProtectionType.completeUntilFirstUserAuthentication])
            var target = Self.url
            var values = URLResourceValues()
            values.isExcludedFromBackup = true
            try? target.setResourceValues(values)
        }
        file = try? FileHandle(forWritingTo: Self.url)
        _ = try? file?.seekToEnd()
    }

    private func write(_ row: [Double]) {
        let line = row.map { String($0) }.joined(separator: ",") + "\n"
        try? file?.write(contentsOf: Data(line.utf8))
    }
}

/// Fragt den Standort genau einmal ab.
private final class OneShot: NSObject, CLLocationManagerDelegate {
    private let gps = CLLocationManager()
    private var done: ((CLLocation?, String) -> Void)?

    func run(_ done: @escaping (CLLocation?, String) -> Void) {
        self.done = done
        gps.desiredAccuracy = kCLLocationAccuracyNearestTenMeters
        gps.delegate = self
        if gps.authorizationStatus == .notDetermined { gps.requestWhenInUseAuthorization() }
    }

    private func finish(_ location: CLLocation?, _ error: String) {
        let call = done
        done = nil
        gps.delegate = nil
        call?(location, error)
    }

    func locationManagerDidChangeAuthorization(_ gps: CLLocationManager) {
        switch gps.authorizationStatus {
        case .authorizedWhenInUse, .authorizedAlways: gps.requestLocation()
        case .denied, .restricted: finish(nil, "denied")
        default: break
        }
    }

    func locationManager(_ gps: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        finish(locations.last, "")
    }

    func locationManager(_ gps: CLLocationManager, didFailWithError error: Error) {
        finish(nil, (error as? CLError)?.code == .denied ? "denied" : "signal")
    }
}
