export const PASSWORD_HELP='至少7位，包含英文字母和数字；无需同时使用大小写。';
export function passwordError(password){if(typeof password!=='string'||password.length<7||password.length>128)return '密码须为7–128位。';if(!/[A-Za-z]/.test(password)||!/[0-9]/.test(password))return '密码必须同时包含英文字母和数字。';return ''}
export function isEmailCode(code){return typeof code==='string'&&/^[0-9]{6,10}$/.test(code)}
