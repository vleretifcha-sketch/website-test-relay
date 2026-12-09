import { Phone, MessageSquare, FileText, Clock, CheckCircle } from "lucide-react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";

const steps = [
  {
    number: "1",
    icon: Phone,
    title: "Le patient appelle",
    description: "Un appel entrant arrive au cabinet",
  },
  {
    number: "2",
    icon: MessageSquare,
    title: "Relay répond",
    description: "La conversation est guidée naturellement",
  },
  {
    number: "3",
    icon: FileText,
    title: "Information structurée",
    description: "Motif, urgence et identité sont captés",
  },
  {
    number: "4",
    icon: Clock,
    title: "Fiche générée",
    description: "Une fiche d'appel complète est créée",
  },
  {
    number: "5",
    icon: CheckCircle,
    title: "L'équipe agit",
    description: "L'équipe répond au bon moment",
  },
];

function AnimatedIconBorder({ progress, children }: { progress: number; children: React.ReactNode }) {
  // SVG circle parameters
  const size = 64;
  const strokeWidth = 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="relative w-16 h-16 mb-4 z-10">
      {/* Background border */}
      <div className="absolute inset-0 rounded-2xl border-2 border-border bg-card shadow-elevated" />
      
      {/* Animated SVG border */}
      <svg
        className="absolute inset-0 w-full h-full -rotate-90"
        viewBox={`0 0 ${size} ${size}`}
      >
        <rect
          x={strokeWidth / 2}
          y={strokeWidth / 2}
          width={size - strokeWidth}
          height={size - strokeWidth}
          rx={16}
          ry={16}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{
            transition: "stroke-dashoffset 0.1s ease-out",
          }}
        />
      </svg>
      
      {/* Icon content */}
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}

function StepItem({ step, index, scrollYProgress }: { 
  step: typeof steps[0]; 
  index: number; 
  scrollYProgress: MotionValue<number>;
}) {
  const stepStart = index * 0.18;
  const stepEnd = stepStart + 0.25;
  
  const progress = useTransform(
    scrollYProgress,
    [stepStart, stepEnd],
    [0, 1]
  );

  return (
    <motion.div 
      className="relative flex flex-col items-center text-center"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <motion.div style={{ opacity: 1 }}>
        <AnimatedIconBorder progress={progress.get()}>
          <step.icon className="w-7 h-7 text-primary" />
        </AnimatedIconBorder>
      </motion.div>
      
      {/* Use motion value for reactive updates */}
      <motion.div
        className="w-16 h-16 mb-4 z-10 absolute top-0"
        style={{ opacity: 0, pointerEvents: "none" }}
      >
        <motion.div
          className="w-full h-full"
          style={{
            position: "relative",
          }}
        >
          {/* This hidden element triggers re-renders */}
          <motion.span style={{ opacity: progress }} />
        </motion.div>
      </motion.div>
      
      <h3 className="font-semibold text-foreground mb-1">
        {step.title}
      </h3>
      <p className="text-sm text-muted-foreground">
        {step.description}
      </p>
    </motion.div>
  );
}

function StepWithProgress({ step, index, scrollYProgress }: { 
  step: typeof steps[0]; 
  index: number; 
  scrollYProgress: MotionValue<number>;
}) {
  const stepStart = index * 0.18;
  const stepEnd = stepStart + 0.25;
  
  const progress = useTransform(
    scrollYProgress,
    [stepStart, stepEnd],
    [0, 1]
  );

  // SVG rounded rect parameters  
  const size = 64;
  const strokeWidth = 2.5;
  const rx = 16;
  // Approximate perimeter of rounded rect
  const perimeter = 2 * (size - 2 * rx) * 2 + 2 * Math.PI * rx;

  return (
    <motion.div 
      className="relative flex flex-col items-center text-center"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
    >
      <div className="relative w-16 h-16 mb-4 z-10">
        {/* Background */}
        <div className="absolute inset-0 rounded-2xl border-2 border-border bg-card shadow-elevated" />
        
        {/* Animated SVG border - clockwise from top */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox={`0 0 ${size} ${size}`}
          style={{ transform: "rotate(-90deg)" }}
        >
          <motion.rect
            x={strokeWidth / 2}
            y={strokeWidth / 2}
            width={size - strokeWidth}
            height={size - strokeWidth}
            rx={rx}
            ry={rx}
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            style={{ 
              pathLength: progress,
            }}
          />
        </svg>
        
        {/* Icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <step.icon className="w-7 h-7 text-primary" />
        </div>
      </div>
      
      <h3 className="font-semibold text-foreground mb-1">
        {step.title}
      </h3>
      <p className="text-sm text-muted-foreground">
        {step.description}
      </p>
    </motion.div>
  );
}

export function HowItWorksSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 0.8", "end 0.5"],
  });

  const lineWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section id="how-it-works" className="section-padding bg-muted/30">
      <div className="container-wide">
        <div className="max-w-4xl mx-auto">
          {/* Section header */}
          <div className="text-center mb-16">
            <motion.span 
              className="inline-block px-3 py-1 text-sm font-medium text-primary bg-primary/10 rounded-full mb-4"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              Fonctionnement
            </motion.span>
            <motion.h2 
              className="text-3xl md:text-4xl font-semibold text-foreground"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Simple, fluide, invisible.
            </motion.h2>
          </div>

          {/* Steps */}
          <div ref={containerRef} className="relative">
            {/* Connection line - background */}
            <div className="absolute top-8 left-8 right-8 h-0.5 bg-border hidden md:block" />
            
            {/* Connection line - animated fill */}
            <motion.div 
              className="absolute top-8 left-8 h-0.5 bg-primary hidden md:block origin-left"
              style={{ width: lineWidth }}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {steps.map((step, index) => (
                <StepWithProgress 
                  key={index}
                  step={step}
                  index={index}
                  scrollYProgress={scrollYProgress}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
