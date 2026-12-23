import Foundation
import Capacitor
import AuthenticationServices
import CryptoKit

// Toont het inlogvenster van Apple en geeft het identiteitstoken terug aan de webapp.
@objc(AppleLogin)
public class AppleLogin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "AppleLogin"
    public let jsName = "AppleLogin"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "authorize", returnType: CAPPluginReturnPromise)
    ]
    private var open: CAPPluginCall?

    @objc func authorize(_ call: CAPPluginCall) {
        guard let nonce = call.getString("nonce") else { return call.reject("nonce ontbreekt") }
        DispatchQueue.main.async {
            self.open = call
            let request = ASAuthorizationAppleIDProvider().createRequest()
            request.requestedScopes = [.fullName, .email]
            request.nonce = SHA256.hash(data: Data(nonce.utf8)).map { String(format: "%02x", $0) }.joined()
            let controller = ASAuthorizationController(authorizationRequests: [request])
            controller.delegate = self
            controller.presentationContextProvider = self
            controller.performRequests()
        }
    }
}

extension AppleLogin: ASAuthorizationControllerDelegate, ASAuthorizationControllerPresentationContextProviding {
    public func presentationAnchor(for controller: ASAuthorizationController) -> ASPresentationAnchor {
        bridge?.viewController?.view.window ?? ASPresentationAnchor()
    }

    public func authorizationController(controller: ASAuthorizationController, didCompleteWithAuthorization authorization: ASAuthorization) {
        guard let c = authorization.credential as? ASAuthorizationAppleIDCredential,
              let data = c.identityToken, let token = String(data: data, encoding: .utf8) else {
            open?.reject("Geen token"); open = nil; return
        }
        open?.resolve(["identityToken": token, "givenName": c.fullName?.givenName ?? ""])
        open = nil
    }

    public func authorizationController(controller: ASAuthorizationController, didCompleteWithError error: Error) {
        let cancel = (error as? ASAuthorizationError)?.code == .canceled
        open?.reject(error.localizedDescription, cancel ? "CANCEL" : "FOUT")
        open = nil
    }
}
