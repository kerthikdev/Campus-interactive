import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

/** Render locally: the authenticator secret never goes to a QR image service. */
export function AuthenticatorSetup({setup,email,accountKind="management"}:{setup:{secret:string;uri:string};email:string;accountKind?:string}) {
  return <section className="mp-authenticator-setup" aria-label="Authenticator enrollment">
    <ol className="mp-authenticator-steps">
      <li>Open your authenticator app and choose <strong>Add account → Scan QR code</strong>.</li>
      <li>Scan this code, then enter the six-digit code below.</li>
    </ol>
    <figure className="mp-authenticator-qr">
      <QRCodeSVG value={setup.uri} size={240} marginSize={4} level="M" bgColor="#ffffff" fgColor="#000000" title={`Scan to add your OrivianCampus ${accountKind} account`} role="img" aria-label="Authenticator setup QR code"/>
      <figcaption>{email}</figcaption>
    </figure>
    <details className="mp-mfa-secret">
      <summary>Can’t scan? Enter the setup key manually</summary>
      <dl><dt>Account</dt><dd>{email}</dd><dt>Secret key</dt><dd><code className="select-all">{setup.secret}</code></dd><dt>Type</dt><dd>Time-based (TOTP), 6 digits, 30 seconds</dd></dl>
    </details>
    <p className="mp-authenticator-private">Keep this QR code and setup key private. They are shown only during enrollment.</p>
  </section>;
}
