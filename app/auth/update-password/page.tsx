import {redirect} from 'next/navigation';
import {currentUser} from '../../../lib/supabase/server';
import PasswordForm from './PasswordForm';
export const dynamic='force-dynamic';
export default async function Update(){if(!await currentUser())redirect('/login');return <main className="auth-page"><h1>设置新密码</h1><PasswordForm/></main>}
