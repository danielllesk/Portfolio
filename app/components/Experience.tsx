'use client';
import { motion } from 'framer-motion';

interface ExperienceItem {
  title: string;
  organization: string;
  organizationUrl: string;
  dates: string;
  bullets: string[];
}

const experiences: ExperienceItem[] = [
    {
        title: 'Software Engineer',
        organization: 'Skye',
        organizationUrl: 'https://x.com/Skye', 
        dates: 'January 2026 - April 2026',
        bullets: [
            'currently interning, will update this when I can'
        ],
      },
  {
    title: 'Software Engineer',
    organization: 'Guhuza',
    organizationUrl: 'https://www.linkedin.com/company/guhuza/', 
    dates: 'June 2025 - September 2025',
    bullets: [
      'Built a full-stack analytics platform using Dash + Plotly for real-time engagement insights',
      'Automated ETL pipelines (Python, Pandas, SQLAlchemy) to process 2+ years of MySQL data',
      'Delivered dashboards used in weekly product reviews to guide product optimization and content strategy',
      'Improved internal data quality by designing validation scripts to flag missing, inconsistent, or outlier records'
    ],
  }
];

export default function Experience() {
  return (
    <section id="experience" className="min-h-screen flex items-center justify-center px-6 pt-20">
      <div className="max-w-4xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-12">Experience</h2>
          
          <div className="space-y-8">
            {experiences.map((exp, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="border-l-2 border-gray-800 pl-6 pb-8"
              >
                <h3 className="text-2xl font-semibold mb-1">{exp.title}</h3>
                <a 
                  href={exp.organizationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition-colors underline decoration-dotted underline-offset-2"
                >
                  {exp.organization}
                </a>
                <p className="text-sm text-gray-500 mb-4 mt-2">{exp.dates}</p>
                <ul className="space-y-2 text-gray-300">
                  {exp.bullets.map((bullet, i) => (
                    <li key={i} className="flex items-start">
                      <span className="mr-2">•</span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-12"
          >
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-6 py-3 bg-white text-black rounded hover:bg-gray-200 transition-colors"
            >
              TLDR: Resume (PDF)
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
