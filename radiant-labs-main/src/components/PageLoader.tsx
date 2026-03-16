import { motion, AnimatePresence } from 'framer-motion';
import { FlaskConical } from 'lucide-react';

interface PageLoaderProps {
  isLoading: boolean;
}

const PageLoader = ({ isLoading }: PageLoaderProps) => {
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, hsl(221 83% 53%), hsl(222 47% 11%))' }}
        >
          <div className="flex flex-col items-center gap-6">
            {/* Spinning flask with orbiting particles */}
            <div className="relative w-24 h-24">
              {/* Orbiting particles */}
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  className="absolute w-3 h-3 rounded-full"
                  style={{
                    background: i === 0 ? 'hsl(199 89% 48%)' : i === 1 ? 'hsl(158 64% 52%)' : 'hsl(38 92% 50%)',
                    boxShadow: `0 0 10px ${i === 0 ? 'hsl(199 89% 48%)' : i === 1 ? 'hsl(158 64% 52%)' : 'hsl(38 92% 50%)'}`,
                  }}
                  animate={{
                    rotate: 360,
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'linear',
                    delay: i * 0.3,
                  }}
                  initial={{
                    x: Math.cos((i * 2 * Math.PI) / 3) * 40 + 42,
                    y: Math.sin((i * 2 * Math.PI) / 3) * 40 + 42,
                  }}
                />
              ))}
              
              {/* Center flask icon */}
              <motion.div
                className="absolute inset-0 flex items-center justify-center"
                animate={{ 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20">
                  <FlaskConical className="w-8 h-8 text-white" />
                </div>
              </motion.div>
            </div>

            {/* Loading text */}
            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <motion.p
                className="text-white/90 text-lg font-medium"
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                Loading NCRL...
              </motion.p>
              
              {/* Loading bar */}
              <div className="mt-4 w-48 h-1 bg-white/20 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, hsl(199 89% 48%), hsl(158 64% 52%), hsl(38 92% 50%))' }}
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PageLoader;
