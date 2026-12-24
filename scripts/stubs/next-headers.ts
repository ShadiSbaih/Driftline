// Test-only stub for "next/headers": spec tests set the session cookie here.
let token: string | undefined;

export function setTestToken(value: string | undefined) {
  token = value;
}

export function cookies() {
  return {
    get: (name: string) => (token ? { name, value: token } : undefined),
  };
}
