// Margin for Mac: a native window around the Margin web app, with a Focus lock that
// takes over the screen and blocks switching apps, quitting, force quit and logging out
// until the session ends or the password is entered.
// Build: mac/install.sh (swiftc, no Xcode project needed).
import Cocoa
import WebKit
import CryptoKit

let SYNC_URL = URL(string: "https://claude.ai/artifact/S29TkSfjczWLLAtugStMXi")!
let OFFLINE_URL = URL(string: "https://hiaryankn-bit.github.io/Margin/")!
// Pages Margin may show while locked. Everything else is blocked until the session ends.
let LOCK_HOSTS = ["claude.ai", "claudeusercontent.com", "anthropic.com", "hiaryankn-bit.github.io", "githubusercontent.com"]

func sha256Hex(_ s: String) -> String {
    SHA256.hash(data: Data(s.utf8)).map { String(format: "%02x", $0) }.joined()
}

final class KioskWindow: NSWindow {
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { true }
}

final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    var window: NSWindow!
    var web: WKWebView!
    var kiosk: KioskWindow?
    var bar: NSVisualEffectView?
    var barLabel: NSTextField?
    var timer: Timer?
    var lockEnd: Date?
    var lockFrame: WKFrameInfo?
    var keyMonitor: Any?
    var activateObserver: NSObjectProtocol?
    let d = UserDefaults.standard

    var locked: Bool { lockEnd != nil }

    // MARK: launch
    func applicationDidFinishLaunching(_ n: Notification) {
        buildMenu()
        let cfg = WKWebViewConfiguration()
        cfg.websiteDataStore = .default()
        cfg.preferences.javaScriptCanOpenWindowsAutomatically = true
        cfg.userContentController.add(self, name: "marginFocus")
        cfg.userContentController.addUserScript(WKUserScript(source: "window.MARGIN_MAC=1;", injectionTime: .atDocumentStart, forMainFrameOnly: false))
        if #available(macOS 12.3, *) { cfg.preferences.isElementFullscreenEnabled = true }
        web = WKWebView(frame: .zero, configuration: cfg)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsBackForwardNavigationGestures = false
        web.customUserAgent = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15"
        if #available(macOS 13.3, *) { web.isInspectable = true }

        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1180, height: 820),
                          styleMask: [.titled, .closable, .miniaturizable, .resizable],
                          backing: .buffered, defer: false)
        window.title = "Margin"
        window.minSize = NSSize(width: 420, height: 520)
        window.contentView = web
        window.delegate = self
        window.center()
        window.setFrameAutosaveName("MarginMain")
        window.makeKeyAndOrderFront(nil)
        loadApp()
        NSApp.activate(ignoringOtherApps: true)

        // A timed lock that was running when the app was killed or the Mac restarted carries on
        if let end = d.object(forKey: "lockEnd") as? Date, end > Date() { startLock(until: end) }
        else { d.removeObject(forKey: "lockEnd") }
    }

    func loadApp() {
        // The GitHub Pages build is the default, so every fix published there reaches the app
        // without switching anything. The claude.ai copy is only loaded when chosen in View.
        let synced = d.bool(forKey: "synced")
        web.load(URLRequest(url: synced ? SYNC_URL : OFFLINE_URL))
        window.title = synced ? "Margin (synced)" : "Margin"
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ s: NSApplication) -> Bool { !locked }
    func applicationShouldTerminate(_ s: NSApplication) -> NSApplication.TerminateReply { locked ? .terminateCancel : .terminateNow }
    func windowShouldClose(_ w: NSWindow) -> Bool { !locked }

    // MARK: menus
    func buildMenu() {
        let main = NSMenu()
        func sub(_ title: String, _ items: [NSMenuItem]) {
            let it = NSMenuItem(title: title, action: nil, keyEquivalent: "")
            let m = NSMenu(title: title); items.forEach { m.addItem($0) }
            it.submenu = m; main.addItem(it)
        }
        func item(_ t: String, _ a: Selector?, _ k: String = "", _ mods: NSEvent.ModifierFlags = [.command]) -> NSMenuItem {
            let i = NSMenuItem(title: t, action: a, keyEquivalent: k); i.keyEquivalentModifierMask = mods; return i
        }
        sub("Margin", [
            item("About Margin", #selector(NSApplication.orderFrontStandardAboutPanel(_:))),
            .separator(),
            item("Start Focus Lock…", #selector(menuStartLock), "f", [.command, .shift]),
            item("End Focus Lock…", #selector(menuEndLock), "e", [.command, .shift]),
            item("Change Focus Password…", #selector(changePassword)),
            .separator(),
            item("Hide Margin", #selector(NSApplication.hide(_:)), "h"),
            item("Quit Margin", #selector(NSApplication.terminate(_:)), "q"),
        ])
        sub("Edit", [
            item("Undo", Selector(("undo:")), "z"),
            item("Redo", Selector(("redo:")), "z", [.command, .shift]),
            .separator(),
            item("Cut", #selector(NSText.cut(_:)), "x"),
            item("Copy", #selector(NSText.copy(_:)), "c"),
            item("Paste", #selector(NSText.paste(_:)), "v"),
            item("Select All", #selector(NSText.selectAll(_:)), "a"),
        ])
        sub("View", [
            item("Reload", #selector(reload), "r"),
            item("Use Synced Version (Claude account)", #selector(useSynced)),
            item("Use GitHub Pages Build (default)", #selector(useOffline)),
            .separator(),
            item("Actual Size", #selector(zoomReset), "0"),
            item("Zoom In", #selector(zoomIn), "="),
            item("Zoom Out", #selector(zoomOut), "-"),
            item("Enter Full Screen", #selector(NSWindow.toggleFullScreen(_:)), "f", [.command, .control]),
        ])
        sub("Window", [
            item("Minimize", #selector(NSWindow.performMiniaturize(_:)), "m"),
            item("Close", #selector(NSWindow.performClose(_:)), "w"),
        ])
        NSApp.mainMenu = main
    }

    @objc func reload() { web.reload() }
    @objc func useSynced() { d.set(true, forKey: "synced"); loadApp() }
    @objc func useOffline() { d.set(false, forKey: "synced"); loadApp() }
    @objc func zoomReset() { web.pageZoom = 1 }
    @objc func zoomIn() { web.pageZoom = min(2, web.pageZoom + 0.1) }
    @objc func zoomOut() { web.pageZoom = max(0.6, web.pageZoom - 0.1) }

    // MARK: password
    var hasPassword: Bool { d.string(forKey: "lockHash") != nil }
    func check(_ pw: String) -> Bool {
        guard let salt = d.string(forKey: "lockSalt"), let h = d.string(forKey: "lockHash") else { return false }
        return sha256Hex(salt + ":" + pw) == h
    }
    func setPassword(_ pw: String) {
        let salt = (0..<16).map { _ in String(format: "%02x", UInt8.random(in: 0...255)) }.joined()
        d.set(salt, forKey: "lockSalt"); d.set(sha256Hex(salt + ":" + pw), forKey: "lockHash")
    }
    func secureField(_ placeholder: String, y: CGFloat) -> NSSecureTextField {
        let f = NSSecureTextField(frame: NSRect(x: 0, y: y, width: 260, height: 24)); f.placeholderString = placeholder; return f
    }

    @objc func changePassword() {
        if locked { beep("You can't change the password during a Focus Lock."); return }
        let a = NSAlert(); a.messageText = hasPassword ? "Change your Focus password" : "Set a Focus password"
        a.informativeText = "This password ends a Focus Lock early. Margin's phone app uses the same password when your progress syncs."
        let box = NSView(frame: NSRect(x: 0, y: 0, width: 260, height: hasPassword ? 88 : 58))
        let cur = secureField("Current password", y: 64), p1 = secureField("New password", y: 32), p2 = secureField("Type it again", y: 0)
        if hasPassword { box.addSubview(cur) }; box.addSubview(p1); box.addSubview(p2)
        a.accessoryView = box; a.addButton(withTitle: "Save"); a.addButton(withTitle: "Cancel")
        a.window.initialFirstResponder = hasPassword ? cur : p1
        guard a.runModal() == .alertFirstButtonReturn else { return }
        if hasPassword && !check(cur.stringValue) { beep("That isn't your current password."); return }
        guard p1.stringValue.count >= 4, p1.stringValue == p2.stringValue else { beep("Passwords need at least 4 characters and must match."); return }
        setPassword(p1.stringValue)
    }

    func beep(_ msg: String) {
        let a = NSAlert(); a.messageText = msg; a.alertStyle = .warning; a.addButton(withTitle: "OK")
        if let k = kiosk { a.beginSheetModal(for: k) } else { a.runModal() }
    }

    // MARK: start / end
    func durationTitle(_ m: Int) -> String {
        if m < 60 { return "\(m) minutes" }
        if m % 60 != 0 { return "\(m / 60) h \(m % 60) min" }
        return m == 60 ? "1 hour" : "\(m / 60) hours"
    }

    @objc func menuStartLock() {
        if locked { return }
        let a = NSAlert(); a.messageText = "Start a Focus Lock"
        a.informativeText = "Margin fills the screen and blocks other apps, quitting, force quit and logging out until the time is up or you enter your password."
        let needPw = !hasPassword
        let box = NSView(frame: NSRect(x: 0, y: 0, width: 260, height: needPw ? 92 : 28))
        let pop = NSPopUpButton(frame: NSRect(x: 0, y: needPw ? 64 : 0, width: 260, height: 26))
        let mins = [25, 50, 90, 120, 180, 240]
        pop.addItems(withTitles: mins.map(durationTitle))
        pop.selectItem(at: 1)
        box.addSubview(pop)
        let p1 = secureField("Choose a password", y: 32), p2 = secureField("Type it again", y: 0)
        if needPw { box.addSubview(p1); box.addSubview(p2) }
        a.accessoryView = box; a.addButton(withTitle: "Lock"); a.addButton(withTitle: "Cancel")
        guard a.runModal() == .alertFirstButtonReturn else { return }
        if needPw {
            guard p1.stringValue.count >= 4, p1.stringValue == p2.stringValue else { beep("Passwords need at least 4 characters and must match."); return }
            setPassword(p1.stringValue)
        }
        startLock(until: Date().addingTimeInterval(Double(mins[pop.indexOfSelectedItem]) * 60))
    }

    @objc func menuEndLock() {
        guard locked, let k = kiosk else { return }
        let a = NSAlert(); a.messageText = "End Focus Lock early?"
        a.informativeText = "Enter your Focus password."
        let f = secureField("Password", y: 0); a.accessoryView = f
        a.addButton(withTitle: "End Lock"); a.addButton(withTitle: "Keep Studying")
        a.window.initialFirstResponder = f
        a.beginSheetModal(for: k) { r in
            guard r == .alertFirstButtonReturn else { return }
            if self.check(f.stringValue) { self.endLock(notify: true) }
            else { NSSound.beep(); self.shake() }
        }
    }

    func startLock(until end: Date) {
        if locked { lockEnd = max(lockEnd!, end); d.set(lockEnd, forKey: "lockEnd"); return }
        guard let screen = window.screen ?? NSScreen.main else { return }
        lockEnd = end; d.set(end, forKey: "lockEnd")
        if window.styleMask.contains(.fullScreen) { window.toggleFullScreen(nil) }

        let k = KioskWindow(contentRect: screen.frame, styleMask: [.borderless], backing: .buffered, defer: false, screen: screen)
        k.isReleasedWhenClosed = false
        k.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
        k.backgroundColor = .windowBackgroundColor
        let root = NSView(frame: NSRect(origin: .zero, size: screen.frame.size)); root.autoresizingMask = [.width, .height]
        let barH: CGFloat = 34
        window.contentView = NSView()
        web.frame = NSRect(x: 0, y: 0, width: root.bounds.width, height: root.bounds.height - barH); web.autoresizingMask = [.width, .height]
        root.addSubview(web)
        let b = NSVisualEffectView(frame: NSRect(x: 0, y: root.bounds.height - barH, width: root.bounds.width, height: barH))
        b.autoresizingMask = [.width, .minYMargin]; b.material = .headerView; b.blendingMode = .withinWindow
        let lbl = NSTextField(labelWithString: "")
        lbl.font = .monospacedDigitSystemFont(ofSize: 13, weight: .medium)
        lbl.frame = NSRect(x: 14, y: 8, width: 420, height: 18)
        let btn = NSButton(title: "End early…", target: self, action: #selector(menuEndLock))
        btn.bezelStyle = .rounded; btn.controlSize = .small
        btn.frame = NSRect(x: root.bounds.width - 110, y: 5, width: 96, height: 24); btn.autoresizingMask = [.minXMargin]
        b.addSubview(lbl); b.addSubview(btn); root.addSubview(b)
        k.contentView = root
        kiosk = k; bar = b; barLabel = lbl

        window.orderOut(nil)
        NSApp.presentationOptions = [.hideDock, .hideMenuBar, .disableProcessSwitching, .disableForceQuit,
                                     .disableSessionTermination, .disableHideApplication, .disableAppleMenu]
        k.setFrame(screen.frame, display: true)
        k.makeKeyAndOrderFront(nil)
        k.makeFirstResponder(web)
        NSApp.activate(ignoringOtherApps: true)

        // Swallow the shortcuts that would leave Margin (the system already blocks Cmd-Tab and Force Quit)
        keyMonitor = NSEvent.addLocalMonitorForEvents(matching: .keyDown) { [weak self] e in
            guard let self = self, self.locked else { return e }
            let f = e.modifierFlags.intersection(.deviceIndependentFlagsMask)
            let c = e.charactersIgnoringModifiers?.lowercased() ?? ""
            if f.contains(.command) && f.contains(.shift) && c == "e" { self.menuEndLock(); return nil }
            if f.contains(.command) && ["q", "w", "h", "m", "n", "t", ",", "`", "\t"].contains(c) { return nil }
            return e
        }
        // If anything else manages to come forward, bring Margin straight back
        activateObserver = NSWorkspace.shared.notificationCenter.addObserver(forName: NSWorkspace.didActivateApplicationNotification, object: nil, queue: .main) { [weak self] note in
            guard let self = self, self.locked,
                  let app = note.userInfo?[NSWorkspace.applicationUserInfoKey] as? NSRunningApplication,
                  app.processIdentifier != ProcessInfo.processInfo.processIdentifier else { return }
            NSApp.activate(ignoringOtherApps: true); self.kiosk?.makeKeyAndOrderFront(nil)
        }
        timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in self?.tick() }
        tick()
    }

    func tick() {
        guard let end = lockEnd else { return }
        let left = Int(end.timeIntervalSinceNow.rounded(.up))
        if left <= 0 { endLock(notify: true); NSSound(named: NSSound.Name("Glass"))?.play(); return }
        let h = left / 3600, m = (left % 3600) / 60, s = left % 60
        barLabel?.stringValue = "Focus Lock  ·  " + (h > 0 ? String(format: "%ld:%02ld:%02ld", h, m, s) : String(format: "%ld:%02ld", m, s)) + " left"
        if NSApp.isActive == false { NSApp.activate(ignoringOtherApps: true); kiosk?.makeKeyAndOrderFront(nil) }
    }

    func endLock(notify: Bool) {
        guard locked else { return }
        lockEnd = nil; d.removeObject(forKey: "lockEnd")
        timer?.invalidate(); timer = nil
        if let m = keyMonitor { NSEvent.removeMonitor(m); keyMonitor = nil }
        if let o = activateObserver { NSWorkspace.shared.notificationCenter.removeObserver(o); activateObserver = nil }
        NSApp.presentationOptions = []
        web.removeFromSuperview()
        window.contentView = web
        kiosk?.orderOut(nil); kiosk = nil; bar = nil; barLabel = nil
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        if notify {
            let js = "window.dispatchEvent(new CustomEvent('marginFocusEnded'))"
            if #available(macOS 11.0, *), let fr = lockFrame { web.evaluateJavaScript(js, in: fr, in: .page) { _ in } }
            web.evaluateJavaScript(js) { _, _ in }
        }
        lockFrame = nil
    }

    func shake() {
        guard let k = kiosk else { return }
        let o = k.frame.origin
        for (i, dx) in [-14.0, 14, -9, 9, -4, 0].enumerated() {
            DispatchQueue.main.asyncAfter(deadline: .now() + Double(i) * 0.05) { k.setFrameOrigin(NSPoint(x: o.x + dx, y: o.y)) }
        }
    }

    // MARK: messages from the page
    // {action:"start", minutes, salt, hash}: lock for that long, ending early needs the page's password
    // {action:"end", password}: end early if the password matches
    func userContentController(_ uc: WKUserContentController, didReceive msg: WKScriptMessage) {
        guard let o = msg.body as? [String: Any], let action = o["action"] as? String else { return }
        if action == "start" {
            let minutes = max(1, min(480, (o["minutes"] as? NSNumber)?.intValue ?? 50))
            if let salt = o["salt"] as? String, let hash = o["hash"] as? String, !salt.isEmpty, hash.count == 64 {
                if !locked { d.set(salt, forKey: "lockSalt"); d.set(hash, forKey: "lockHash") }
            }
            guard hasPassword else { return }
            lockFrame = msg.frameInfo
            startLock(until: Date().addingTimeInterval(Double(minutes) * 60))
        } else if action == "end", let pw = o["password"] as? String, check(pw) {
            endLock(notify: false)
        }
    }

    // MARK: navigation
    func allowedWhileLocked(_ url: URL?) -> Bool {
        guard let url = url else { return false }
        if ["about", "data", "blob"].contains(url.scheme ?? "") { return true }
        guard let host = url.host?.lowercased() else { return false }
        return LOCK_HOSTS.contains { host == $0 || host.hasSuffix("." + $0) }
    }

    @objc func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if locked && !allowedWhileLocked(a.request.url) { decisionHandler(.cancel); return }
        // Ordinary links out of Margin open in the browser, but never during a lock
        if !locked, a.navigationType == .linkActivated, a.targetFrame?.isMainFrame ?? true, let u = a.request.url,
           !allowedWhileLocked(u), !(u.host ?? "").contains("google.com"), !(u.host ?? "").contains("apple.com") {
            NSWorkspace.shared.open(u); decisionHandler(.cancel); return
        }
        decisionHandler(.allow)
    }

    // window.open: sign-in pages load in place; other links go to the browser unless locked
    @objc func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? {
        guard let u = a.request.url else { return nil }
        if locked { return nil }
        let h = u.host ?? ""
        if h.hasSuffix("claude.ai") || h.hasSuffix("google.com") || h.hasSuffix("apple.com") { w.load(a.request) }
        else { NSWorkspace.shared.open(u) }
        return nil
    }

    @available(macOS 12.0, *)
    @objc func webView(_ w: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType, decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        decisionHandler(.grant) // microphone for the voice tutor and lecture recording
    }

    @objc func webView(_ w: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let o = NSOpenPanel(); o.allowsMultipleSelection = p.allowsMultipleSelection; o.canChooseDirectories = false
        o.begin { r in completionHandler(r == .OK ? o.urls : nil) }
    }

    @objc func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = NSAlert(); a.messageText = m; a.addButton(withTitle: "OK"); a.runModal(); completionHandler()
    }

    @objc func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = NSAlert(); a.messageText = m; a.addButton(withTitle: "OK"); a.addButton(withTitle: "Cancel")
        completionHandler(a.runModal() == .alertFirstButtonReturn)
    }

    @objc func webView(_ w: WKWebView, runJavaScriptTextInputPanelWithPrompt p: String, defaultText t: String?, initiatedByFrame f: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        let a = NSAlert(); a.messageText = p
        let tf = NSTextField(frame: NSRect(x: 0, y: 0, width: 260, height: 24)); tf.stringValue = t ?? ""; a.accessoryView = tf
        a.addButton(withTitle: "OK"); a.addButton(withTitle: "Cancel")
        completionHandler(a.runModal() == .alertFirstButtonReturn ? tf.stringValue : nil)
    }

    @objc func webViewWebContentProcessDidTerminate(_ w: WKWebView) { w.reload() }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.setActivationPolicy(.regular)
app.run()
