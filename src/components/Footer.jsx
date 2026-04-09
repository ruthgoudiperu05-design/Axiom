import { Hexagon } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="w-full py-8 mt-auto border-t border-gray-800 bg-surface">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row justify-between items-center">
                <div className="flex items-center space-x-2 mb-4 md:mb-0">
                     <Hexagon className="w-5 h-5 text-primary drop-shadow-[0_0_5px_rgba(236,72,153,0.8)]" />
                     <span className="text-textSecondary font-medium text-sm">© 2026 Axiom Web3 Protocol</span>
                </div>
                
                <div className="flex space-x-6">
                    <a href="#" className="text-sm text-gray-500 hover:text-primary transition-colors">Privacy</a>
                    <a href="#" className="text-sm text-gray-500 hover:text-primary transition-colors">Terms</a>
                    <a href="#" className="text-sm text-gray-500 hover:text-primary transition-colors">Explorer</a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
