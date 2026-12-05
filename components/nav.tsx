import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';

export default async function Nav() {
    const user = await getCurrentUser();
    
    return (
        <nav className='flex flex-wrap gap-4 border-b p-4 text-sm'>
            <Link href='/'>Home</Link>
            <Link href='/parts'>Parts</Link>
            <Link href='/projects'>Projects</Link>
            <Link href='/schedule'>Schedule</Link>
            <Link href='/videos'>Videos</Link>
            {user && <Link href='/my-loans'>My loans</Link>}
            {user && user.role !== 'student' && <Link href='/admin/loans'>Manage
                loans</Link>}
        </nav>
    );
}
