import type { Metadata } from 'next';
import GeometricNavigation from '@/components/geometric-navigation';
import { socialLinks } from '@/lib/social-links';
import styles from './social.module.css';

export const metadata: Metadata = {
  title: 'Social — Diljith',
  description: 'Connect with Diljith on LinkedIn, read on Medium, and explore projects on GitHub.',
  alternates: { canonical: '/social' },
  openGraph: {
    title: 'Find Diljith online',
    description: 'LinkedIn, Medium, and GitHub — all in one place.',
    url: '/social',
    type: 'website',
  },
};

export default function SocialPage() {
  return (
    <main className={styles.page}>
      <GeometricNavigation />
      <section aria-labelledby="social-title" className={styles.content}>
        <h1 id="social-title" className="sr-only">Find me online</h1>
        <ul className={styles.links}>
          {socialLinks.map(({ name, href }) => (
            <li key={name}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${name} (opens in a new tab)`}
                className={styles.link}
              >
                <span aria-hidden="true">
                  {name.toUpperCase().split('').map((letter, index) => (
                    <span key={index} className={styles.letter}>
                      <span className={styles.front} style={{ transitionDelay: `${index * 18}ms` }}>{letter}</span>
                      <span className={styles.back} style={{ transitionDelay: `${index * 18}ms` }}>{letter}</span>
                    </span>
                  ))}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
