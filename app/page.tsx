import Navigation from './components/Navigation';
import About from './components/About';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Now from './components/Now';

export default function Home() {
  return (
    <main>
      <Navigation />
      <About />
      <Experience />
      <Projects />
      <Now />
    </main>
  );
}
