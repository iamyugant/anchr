/**
 * Unlock with the device's own Face ID, fingerprint or screen lock.
 * There is no server here, so this only gates the demo on this device.
 */
const random = () => crypto.getRandomValues(new Uint8Array(32))
const encode = (bytes: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(bytes)))
const decode = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0))

export async function passkeyAvailable() {
  try {
    return !!window.PublicKeyCredential && (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())
  } catch {
    return false
  }
}

export async function createPasskey(name: string) {
  const credential = (await navigator.credentials.create({
    publicKey: {
      challenge: random(),
      rp: { name: 'anchr prototype' },
      user: { id: random(), name, displayName: name },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required' },
    },
  })) as PublicKeyCredential
  return encode(credential.rawId)
}

export async function checkPasskey(id: string) {
  const result = await navigator.credentials.get({
    publicKey: { challenge: random(), allowCredentials: [{ type: 'public-key', id: decode(id) }], userVerification: 'required' },
  })
  return !!result
}
