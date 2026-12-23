// Stylesheets are imported with the browser's own CSS module import (D-167).
declare module "*.css" {
  const sheet: CSSStyleSheet;
  export default sheet;
}
