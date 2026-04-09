import { motion } from 'framer-motion';

const Loader = ({ fullScreen = false }) => {
    const loaderContent = (
        <div className="flex flex-col items-center justify-center space-y-4">
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full"
            />
            <p className="text-sm text-gray-400 animate-pulse font-mono tracking-wider">VERIFYING ON-CHAIN...</p>
        </div>
    );

    if (fullScreen) {
        return (
            <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm">
                {loaderContent}
            </div>
        );
    }

    return (
        <div className="w-full py-12 flex justify-center items-center">
            {loaderContent}
        </div>
    );
};

export default Loader;
