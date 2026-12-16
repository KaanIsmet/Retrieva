import { Link } from 'react-router-dom'

export default function Footer() {
    const links = [
        {
            label: 'Privacy Policy',
            to: '/policy'
        },
        {
            label: 'Terms of Service',
            to: '/service'
        }
    ]
    return (
        <footer className='flex items-center justify-between px-8 py-4'>
            <div className='text-2xl font-bold'>
                <span className='text-[#70B3AB]'>r</span>etrieva
            </div>
            <div className='flex items-center gap-4'>
                <ul className='flex items-center gap-4'>
                    {links.map((link) => (
                        <li key={link.to}>
                            <Link to={link.to}>{link.label}</Link>
                        </li>
                    ))}
                </ul>           
            </div>
        </footer>
    )
}