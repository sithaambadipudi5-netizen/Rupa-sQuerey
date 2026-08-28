import React from 'react';
import { Mail, Award, BookOpen, Database, Sparkles, Heart, Terminal, Code2, CheckCircle2 } from 'lucide-react';

export const AboutAuthorView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Hero Header */}
      <div className="text-center space-y-4">
        <div className="w-20 h-20 rounded-3xl mx-auto bg-gradient-to-tr from-sky-500 via-indigo-600 to-purple-600 flex items-center justify-center text-white text-3xl shadow-xl shadow-sky-500/20">
          <Database className="w-10 h-10" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
          About RUPA's Query
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          An interactive, intelligent relational database education and query execution environment created by <strong>Ambadipudi Rupavani</strong>.
        </p>
      </div>

      {/* Author Profile Card */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-3xl p-8 bg-white dark:bg-slate-900 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Ambadipudi Rupavani</h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
                Author & Engineer
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Computer Science & Engineering • Relational Databases & Analytics
            </p>
          </div>

          <a
            href="mailto:ambadipudirupavani28@gmail.com"
            className="px-4 py-2 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 hover:bg-sky-100 text-xs font-bold flex items-center gap-2 transition-colors"
          >
            <Mail className="w-4 h-4 text-sky-500" />
            <span>ambadipudirupavani28@gmail.com</span>
          </a>
        </div>

        {/* Vision Statement */}
        <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">Vision & Philosophy</h3>
          <p>
            Relational databases power virtually all modern digital products, financial ledgers, healthcare platforms, and high-scale applications. Yet, traditional database education frequently relies on static slides or disconnected CLI environments that discourage beginners.
          </p>
          <p>
            <strong>RUPA's Query</strong> was created to eliminate that barrier. By unifying an in-browser SQLite execution sandbox, 12 modular curriculum levels, 200+ automated practice problems, and state-of-the-art <strong>Gemini AI Tutoring</strong>, learners develop deep intuition for relational algebra, set logic, and query optimization without needing complex local server installations.
          </p>
        </div>

        {/* Platform Core Tenets */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <Code2 className="w-5 h-5 text-sky-500" />
            <h4 className="font-bold text-xs text-slate-900 dark:text-white">Real-Time Execution</h4>
            <p className="text-xs text-slate-500">Every query is executed live against real schemas with full relational constraints.</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            <h4 className="font-bold text-xs text-slate-900 dark:text-white">AI-Powered Tutoring</h4>
            <p className="text-xs text-slate-500">Instant diagnosis for syntax bugs and progressive hints that teach rather than spoil.</p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <Award className="w-5 h-5 text-emerald-500" />
            <h4 className="font-bold text-xs text-slate-900 dark:text-white">Career Readiness</h4>
            <p className="text-xs text-slate-500">Curated real-world projects and 60+ technical interview scenarios for top companies.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
