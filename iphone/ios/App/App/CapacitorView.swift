import SwiftUI
import Capacitor

/// Meldet die eigenen Module von Satz an, zusätzlich zu den Modulen von Capacitor.
class SatzViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(SatzHealth())
        bridge?.registerPluginInstance(SatzTrack())
    }
}

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        SatzViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}
