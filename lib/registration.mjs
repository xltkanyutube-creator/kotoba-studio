import {passwordError,isEmailCode} from './auth-validation.mjs';
export async function registerEmail(client,email,password,origin){const error=passwordError(password);if(error)throw new Error(error);return client.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:origin+'/auth/callback'}})}
export async function verifyRegistration(client,email,token){if(!isEmailCode(token))return false;const {data,error}=await client.auth.verifyOtp({email,token,type:'email'});return Boolean(!error&&data?.session&&data?.user?.email_confirmed_at)}
export async function resendRegistration(client,email){return client.auth.resend({type:'signup',email})}
