import { motion } from "motion/react";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  icon = "🌱",
  action,
}: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      <img
        src="/assets/generated/empty-state-plant.dim_300x300.png"
        alt=""
        className="w-32 h-32 object-contain mb-4 opacity-80"
      />
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="font-display font-semibold text-lg text-foreground mb-2">
        {title}
      </h3>
      <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mb-4">
        {description}
      </p>
      {action}
    </motion.div>
  );
}
