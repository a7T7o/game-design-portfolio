const RAW_BASE = import.meta.env.BASE_URL || '/';
const BASE = RAW_BASE.replace(/\/$/, '');

/** 站内路径加 base；外链、锚点、mailto/tel 原样返回 */
export function href(path: string = ''): string {
  if (!path || path === '/') return `${BASE}/`;
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  return `${BASE}/${path.replace(/^\//, '')}`;
}

/** 纯静态资源路径（public/ 下的文件），不加前导斜杠 */
export function asset(path: string): string {
  return href(path);
}

/** 页面对应的规范 URL */
export function canonical(path: string = '/'): string {
  return `https://a7t7o.github.io${BASE}${path.startsWith('/') ? path : '/' + path}`;
}