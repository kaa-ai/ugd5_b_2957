import React, { ReactNode } from 'react';

type Props = {
  title: string;
  children: React.ReactNode;
};

const AuthFormWrapper = ({ title, children }: Props) => {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">
          {title}
        </h1>
        {children}
      </div>
    </main>
  );
};

export default AuthFormWrapper;