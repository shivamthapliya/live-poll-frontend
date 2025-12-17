import React from 'react';
import { Sparkles } from 'lucide-react';

export default function KickedOutScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-white">
      <div className="text-center max-w-2xl">
        {/* Header Badge */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-white text-sm font-medium bg-[#7765DA]">
            <Sparkles size={16} />
            Intervue Poll
          </div>
        </div>

        {/* Main Message */}
        <h1 className="text-5xl font-bold text-[#373737] mb-6">
          You've been Kicked out !
        </h1>
        
        <p className="text-xl text-[#6E6E6E] leading-relaxed">
          Looks like the teacher had removed you from the poll system .Please Try again sometime.
        </p>
      </div>
    </div>
  );
}