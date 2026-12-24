// Local demo only. This check does not authorize access to server resources.
export async function passwordDigest(password, salt) {
  const key = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'],
  )
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2',
    salt: new Uint8Array(salt),
    iterations: 600000,
    hash: 'SHA-256',
  }, key, 256)
  return btoa(String.fromCharCode(...new Uint8Array(bits)))
}
