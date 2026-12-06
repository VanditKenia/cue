import { motion } from 'framer-motion';

export function Home() {
  return (
    <main className="min-h-screen grid place-items-center p-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="font-display text-5xl font-semibold tracking-tight">CUE</h1>
        <p className="mt-3 text-text-1">Know exactly when to look up.</p>
        <a href="/debug" className="mt-6 inline-block text-sm text-text-2 underline">engine debug</a>
      </motion.div>
    </main>
  );
}
