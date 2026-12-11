import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Code2, Cpu, GitBranch, Play } from "lucide-react";
import { Link } from "react-router-dom";

const BST_STEPS = [
  { activeNode: 10, visited: [10], status: "Compare target 18 > 10 → go right" },
  { activeNode: 15, visited: [10, 15], status: "Compare target 18 > 15 → go right" },
  { activeNode: 18, visited: [10, 15, 18], status: "Target 18 found in 3 steps (O(log n))" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function AnimatedLandingHero() {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % BST_STEPS.length);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  const currentStep = BST_STEPS[stepIndex] ?? BST_STEPS[0];
  if (!currentStep) return null;

  return (
    <div className="relative overflow-hidden bg-[#060913] text-white">
      {/* Ambient Animated Mesh Orbs */}
      <div className="pointer-events-none absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full bg-blue-600/25 blur-[130px] animate-mesh-blue" />
      <div className="pointer-events-none absolute top-12 -right-24 h-[460px] w-[460px] rounded-full bg-purple-600/25 blur-[130px] animate-mesh-purple" />

      {/* Hero Content */}
      <motion.section
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative mx-auto max-w-6xl px-6 pt-20 pb-24 text-center"
      >
        {/* Pill Badge */}
        <motion.div variants={itemVariants} className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-slate-300 backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-blue-500 animate-ping" />
          <span>Deterministic algorithm laboratory</span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={itemVariants}
          className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl leading-[1.08]"
        >
          See the algorithm,{" "}
          <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
            not just the answer.
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={itemVariants}
          className="mx-auto mt-6 max-w-2xl text-base text-slate-400 sm:text-lg"
        >
          Step through data structures one event at a time, repair intentionally broken code,
          and benchmark real time complexity inside isolated judge sandboxes.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          variants={itemVariants}
          className="mt-9 flex flex-wrap items-center justify-center gap-4"
        >
          <Link
            to="/challenges"
            className="group inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500"
          >
            Start Solving
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            to="/learn"
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.03] px-6 py-3 text-sm font-semibold text-slate-200 backdrop-blur-md transition hover:border-white/30 hover:bg-white/[0.07]"
          >
            <Play className="h-4 w-4 text-blue-400" />
            Explore Visualizers
          </Link>
        </motion.div>

        {/* Interactive Split Preview Card */}
        <motion.div
          variants={itemVariants}
          className="mx-auto mt-14 grid max-w-5xl grid-cols-1 overflow-hidden rounded-2xl border border-white/10 bg-[#0b1020]/90 text-left shadow-2xl shadow-blue-950/40 backdrop-blur-xl md:grid-cols-2"
        >
          {/* Left: Code Snippet */}
          <div className="border-b border-white/10 p-6 font-mono text-xs sm:text-sm md:border-r md:border-b-0">
            <div className="mb-4 flex items-center justify-between text-slate-400">
              <span className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-blue-400" />
                bst_search.ts
              </span>
              <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-400">
                Live Trace
              </span>
            </div>
            <pre className="space-y-1.5 text-slate-300 overflow-x-auto">
              <code>
                <span className="text-purple-400">function</span>{" "}
                <span className="text-blue-400">searchBST</span>(root, target) {"{"}
                {"\n"}  <span className="text-purple-400">let</span> curr = root;
                {"\n"}  <span className="text-purple-400">while</span> (curr) {"{"}
                {"\n"}    <span className="text-slate-500">// Active node: {currentStep.activeNode}</span>
                {"\n"}    <span className="text-purple-400">if</span> (curr.val === target) <span className="text-purple-400">return</span> curr;
                {"\n"}    curr = target &lt; curr.val ? curr.left : curr.right;
                {"\n"}  {"}"}
                {"\n"}  <span className="text-purple-400">return null</span>;
                {"\n"}{"}"}
              </code>
            </pre>
          </div>

          {/* Right: Animated Tree Traversal Preview */}
          <div className="flex flex-col justify-between p-6">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Target: <strong className="text-purple-400">18</strong></span>
              <span>Step {stepIndex + 1} / {BST_STEPS.length}</span>
            </div>

            {/* Nodes */}
            <div className="my-6 flex flex-col items-center gap-4 animate-float-slow">
              {[
                [10],
                [6, 15],
                [3, 12, 18],
              ].map((row, rowIdx) => (
                <div key={rowIdx} className="flex items-center gap-8">
                  {row.map((val) => {
                    const isActive = currentStep.activeNode === val;
                    const isVisited = currentStep.visited.includes(val);
                    return (
                      <motion.div
                        key={val}
                        animate={{
                          scale: isActive ? 1.18 : 1,
                          boxShadow: isActive
                            ? "0 0 24px rgba(59,130,246,0.75)"
                            : "0 0 0px rgba(0,0,0,0)",
                        }}
                        transition={{ duration: 0.35 }}
                        className={`flex h-11 w-11 items-center justify-center rounded-full border text-sm font-bold transition-colors ${
                          isActive
                            ? "border-blue-400 bg-blue-500 text-white"
                            : isVisited
                            ? "border-purple-400/60 bg-purple-500/20 text-purple-200"
                            : "border-white/15 bg-white/[0.04] text-slate-400"
                        }`}
                      >
                        {val}
                      </motion.div>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-2 text-xs text-blue-200">
              {currentStep.status}
            </div>
          </div>
        </motion.div>
      </motion.section>

      {/* Bento Feature Grid with Scroll Reveal & Hover Elevation */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              icon: GitBranch,
              title: "Step-by-Step Visualizer",
              desc: "Scrub forward and backward through pointers, recursion stacks, and graph traversals.",
              accent: "group-hover:border-purple-500/50",
            },
            {
              icon: CheckCircle2,
              title: "Repair Broken Code",
              desc: "Diagnose off-by-one bugs and edge-case failures directly in a real multi-language judge.",
              accent: "group-hover:border-blue-500/50",
            },
            {
              icon: Cpu,
              title: "Live Complexity HUD",
              desc: "Compare empirical runtime and memory curves across Python, Node.js, and C++.",
              accent: "group-hover:border-indigo-500/50",
            },
          ].map((feature, idx) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              whileHover={{ y: -6 }}
              className={`group rounded-2xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-md transition-colors ${feature.accent}`}
            >
              <div className="mb-4 inline-flex rounded-xl border border-white/10 bg-blue-500/10 p-3 text-blue-400">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}