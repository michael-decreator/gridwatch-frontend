
import { Link } from 'react-router-dom'

import {
  Zap,
  Users,
  MapPin,
  ShieldCheck,
  Activity,
  FileText,
  CheckCircle2,
  ArrowRight,
  BookOpen,
  Target
} from 'lucide-react'

const features = [
  {
    icon: MapPin,
    title: 'Community reporting',
    description:
      'Residents can report power outages, low voltage and restored electricity in their communities.'
  },
  {
    icon: Activity,
    title: 'Electricity status updates',
    description:
      'Browse recent electricity reports and search for updates from different communities.'
  },
  {
    icon: Users,
    title: 'Community confirmations',
    description:
      'Community members can confirm existing reports to help improve information reliability.'
  },
  {
    icon: ShieldCheck,
    title: 'Report moderation',
    description:
      'Administrators review reports, manage inappropriate content and maintain platform accountability.'
  },
  {
    icon: BookOpen,
    title: 'Safety Centre',
    description:
      'Access electricity safety information and save useful guidance for future reference.'
  },
  {
    icon: FileText,
    title: 'Personal dashboard',
    description:
      'Registered users can manage their reports, update their profiles and monitor their contributions.'
  }
]

const steps = [
  {
    number: '01',
    title: 'Create an account',
    description:
      'Register with your personal information and community location.'
  },
  {
    number: '02',
    title: 'Report electricity status',
    description:
      'Submit a report describing the electricity situation in your area.'
  },
  {
    number: '03',
    title: 'Stay informed',
    description:
      'Explore community reports, confirm updates and access safety information.'
  }
]

export default function About() {
  return (
    <div className="min-h-screen bg-paper">

      {/* Hero section */}

      <section className="bg-brand-900 px-6 py-20 text-white">

        <div className="mx-auto max-w-6xl">

          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest">

            <Zap size={16} className="text-gold" />

            About GridWatch GH

          </div>

          <h1 className="mt-7 max-w-4xl font-display text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">

            Connected communities.

            <span className="mt-2 block text-gold">
              Better electricity awareness.
            </span>

          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-white/75">

            GridWatch GH is a community-driven electricity
            monitoring platform designed to help residents
            share power outage information, stay informed
            and make better everyday decisions.

          </p>

          <div className="mt-8 flex flex-wrap gap-4">

            <Link
              to="/outages"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-bold text-brand-900"
            >
              Explore reports
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/report"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-bold text-white hover:bg-white/10"
            >
              Submit a report
            </Link>

          </div>

        </div>

      </section>

      {/* Problem and mission */}

      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-16 lg:grid-cols-2">

        <article className="rounded-xl border border-slate-200 bg-white p-8">

          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
            <Activity size={25} />
          </div>

          <h2 className="mt-5 text-2xl font-extrabold text-brand-900">
            The problem
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-600">

            Electricity interruptions can affect households,
            students, businesses and essential daily activities.
            Residents may struggle to determine whether an
            interruption affects only their property or an
            entire community.

          </p>

          <p className="mt-4 text-sm leading-7 text-slate-600">

            Limited access to timely local information can
            make it difficult to plan activities and prepare
            for electricity interruptions.

          </p>

        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-8">

          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
            <Target size={25} />
          </div>

          <h2 className="mt-5 text-2xl font-extrabold text-brand-900">
            Our mission
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-600">

            Our mission is to provide an accessible platform
            where communities can share electricity status
            information and improve awareness through
            collective participation.

          </p>

          <p className="mt-4 text-sm leading-7 text-slate-600">

            GridWatch GH promotes responsible reporting,
            community collaboration, electrical safety
            and transparent platform management.

          </p>

        </article>

      </section>

      {/* Features */}

      <section className="border-y border-slate-200 bg-white px-6 py-16">

        <div className="mx-auto max-w-6xl">

          <div className="mx-auto max-w-2xl text-center">

            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Platform features
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-brand-900">
              What GridWatch GH offers
            </h2>

            <p className="mt-4 text-sm leading-7 text-slate-500">
              Practical tools for electricity awareness,
              community participation and responsible reporting.
            </p>

          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {features.map(feature => {
              const Icon = feature.icon

              return (
                <article
                  key={feature.title}
                  className="rounded-xl border border-slate-200 p-6"
                >

                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <Icon size={24} />
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-brand-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {feature.description}
                  </p>

                </article>
              )
            })}

          </div>

        </div>

      </section>

      {/* How it works */}

      <section className="mx-auto max-w-6xl px-6 py-16">

        <div className="text-center">

          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
            Getting started
          </p>

          <h2 className="mt-3 text-3xl font-extrabold text-brand-900">
            How it works
          </h2>

        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">

          {steps.map(step => (
            <article
              key={step.number}
              className="rounded-xl border border-slate-200 bg-white p-7"
            >

              <p className="text-4xl font-extrabold text-brand-600">
                {step.number}
              </p>

              <h3 className="mt-5 text-lg font-bold text-brand-900">
                {step.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {step.description}
              </p>

            </article>
          ))}

        </div>

      </section>

      

{/* Community benefits */}

<section className="bg-brand-50 px-6 py-16">

  <div className="mx-auto max-w-6xl">

    <p className="text-xs font-bold uppercase tracking-widest text-brand-600">
      Built for communities
    </p>

    <h2 className="mt-3 text-3xl font-extrabold text-brand-900">
      Why GridWatch GH matters
    </h2>

    <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
      Better information helps communities make better
      everyday decisions.
    </p>

    <div className="mt-8 grid gap-5 sm:grid-cols-2">

      {[
        {
          icon: Activity,
          title: 'Plan your day',
          description:
            'Stay informed about electricity interruptions and organize your daily activities.'
        },
        {
          icon: Users,
          title: 'Stay connected',
          description:
            'Share updates with your community and help others stay informed.'
        },
        {
          icon: ShieldCheck,
          title: 'Stay safe',
          description:
            'Access practical electrical safety guidance whenever you need it.'
        },
        {
          icon: MapPin,
          title: 'Know your community',
          description:
            'Discover electricity status updates from your area and surrounding communities.'
        }
      ].map(item => {
        const Icon = item.icon

        return (
          <article
            key={item.title}
            className="rounded-xl border border-slate-200 bg-white p-7 transition hover:shadow-md"
          >

            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
              <Icon size={24} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-brand-900">
              {item.title}
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              {item.description}
            </p>

          </article>
        )
      })}

    </div>

  </div>

</section>



      {/* Academic project and disclaimer */}

      <section className="mx-auto max-w-6xl px-6 py-16">

        <div className="rounded-xl border border-slate-200 bg-white p-8">

          <h2 className="text-2xl font-extrabold text-brand-900">
            About the project
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-600">

            GridWatch GH is an academic software development
            project that demonstrates the application of
            frontend development, backend development,
            relational databases, authentication and
            role-based access control to a real-world problem.

          </p>

          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-5">

            <h3 className="font-bold text-amber-900">
              Important information
            </h3>

            <p className="mt-2 text-sm leading-7 text-amber-800">

              GridWatch GH is an independent community
              reporting platform and is not an official
              electricity utility service. Community reports
              may not always reflect current electricity
              conditions. Users should consult their electricity
              provider for official outage information and
              emergency assistance.

            </p>

          </div>

        </div>

      </section>

      {/* Call to action */}

      <section className="bg-brand-900 px-6 py-14 text-center text-white">

        <h2 className="text-3xl font-extrabold">
          Be part of an informed community
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/70">

          Share electricity updates and help your community
          stay informed.

        </p>

        <Link
          to="/report"
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-bold text-brand-900"
        >
          Submit a report
          <ArrowRight size={18} />
        </Link>

      </section>

    </div>
  )
}
