import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, HeartHandshake } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-cream border border-surface-border flex items-center justify-center mx-auto text-forest">
          <HeartHandshake className="w-8 h-8 text-forest" />
        </div>
        <h1 className="font-heading font-extrabold text-4xl text-forest">404</h1>
        <h2 className="font-heading font-bold text-xl text-ink">Page Not Found</h2>
        <p className="text-xs text-ink-muted leading-relaxed">
          The redistribution page or food listing you are seeking may have been fulfilled, expired, or relocated.
        </p>
        <div className="pt-2">
          <Link
            to="/"
            className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-forest text-white text-xs font-bold hover:bg-forest-dark transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to FoodBridge Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
