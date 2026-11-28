import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "../components/Navbar/Navbar";
import Hero from "../components/Hero/Hero";
import Skills from "../components/Skills/Skills";
import Experience from "../components/Experience/Experience";
import Projects from "../components/Projects/Projects";
import Gallery from "../components/Gallery/Gallery";
import DebugLog from "../components/DebugLog/DebugLog";
import Footer from "../components/Footer/Footer";
import TechBelt from "../components/TechBelts/TechBelt";
import useVisitorTracker from "../hooks/useVisitorTracker";

const Home = () => {
  const location = useLocation();
  useVisitorTracker();
  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);
  return (
    <React.Fragment>
      <Navbar />
      <Hero />
      <TechBelt />
      <Skills />
      <Experience />
      <Projects />
      <Gallery />
      <DebugLog />
      <Footer />
      <footer>© 2026 Rahil Saiyed — APIs, architecture & a touch of creativity.</footer>
    </React.Fragment>
  );
};

export default Home;
