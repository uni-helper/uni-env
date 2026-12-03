/** 把 `'true'` / `'false'` 字符串转成布尔值。空字符串与 `undefined` 都视为 `false`。 */
export function toBoolean(val: boolean | string | undefined): boolean {
  return val
    ? val !== 'false'
    : false
}

/** 解析 JSON 字符串。未设置或解析失败时返回空对象。 */
export function parseJSON<T>(val: string | undefined): T {
  try {
    return JSON.parse(val || '{}') as T
  }
  catch {
    return {} as T
  }
}
