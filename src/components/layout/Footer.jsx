
import { Link } from 'react-router-dom'
import { ArrowUpRight, MapPin } from 'lucide-react'
import BrandLogo from '../ui/BrandLogo'

const links = [
  { name: 'Home', path: '/' },
  { name: 'Community Reports', path: '/outages' },
  { name: 'Submit a Report', path: '/report' },
  { name: 'Safety Centre', path: '/safety' },
  { name: 'About GridWatch', path: '/about' }
]

function Footer() {
  return (
    <footer className="bg-brand-900 text-white">

      <div className="h-1 bg-gold" />

      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3 lg:px-8">

        <div>

          <Link to="/">
            <BrandLogo light />
          </Link>

          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">
            Helping communities across Ghana stay informed
            about electricity availability, power interruptions
            and electrical safety.
          </p>

          <div className="mt-5 flex items-center gap-2 text-sm text-gold">
            <MapPin size={16} />
            Built for Ghana
          </div>

        </div>

        <div>

          <h3 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">
            Explore
          </h3>

          <div className="flex flex-col gap-3">

            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="flex w-fit items-center gap-2 text-sm text-white/60 transition hover:text-gold"
              >
                {link.name}
                <ArrowUpRight size={13} />
              </Link>
            ))}

          </div>

        </div>

        <div>

          <h3 className="mb-5 text-sm font-bold uppercase tracking-wider">
            About our information
          </h3>

          <p className="text-sm leading-relaxed text-white/60">
            Electricity information on GridWatch-GH is
            submitted by community members. Reports may
            not represent official electricity provider
            information or current conditions.
          </p>

          <p className="mt-4 text-sm leading-relaxed text-white/60">
            GridWatch-GH is an independent platform and
            is not affiliated with an electricity
            distribution provider.
          </p>

        </div>

      </div>

      <div className="border-t border-white/10">

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-6 py-5 text-xs text-white/50 sm:flex-row lg:px-8">

          <p>
            © {new Date().getFullYear()} GridWatch-GH.
            All rights reserved.
          </p>

          <p>
            Keeping communities informed.
          </p>

        </div>

      </div>

    </footer>
  )
}

export default Footer
