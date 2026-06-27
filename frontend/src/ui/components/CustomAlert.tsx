import React, { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { motion, AnimatePresence } from "framer-motion";

interface CustomAlertProps {
  title: string;
  description?: string;
  variant?: "default" | "destructive";
  icon?: React.ReactNode;
  duration?: number;
  onClose?: () => void;
}

export const CustomAlert: React.FC<CustomAlertProps> = ({
  title,
  description,
  variant = "default",
  icon,
  duration = 3000,
  onClose,
}) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      onClose?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ x: 80, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 80, opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className="fixed bottom-8 right-6 z-50 w-full max-w-md"
        >
          <Alert variant={variant} className="shadow-lg border">
            {icon}

            <AlertTitle>{title}</AlertTitle>
            {description && <AlertDescription>{description}</AlertDescription>}
          </Alert>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
