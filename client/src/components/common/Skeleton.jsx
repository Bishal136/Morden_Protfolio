import React from 'react';

export const Skeleton = ({ className = '' }) => {
  return (
    <div
      className={`animate-pulse bg-[#F4F4F5] rounded-[8px] ${className}`}
      aria-hidden="true"
    />
  );
};

export const CardSkeleton = () => (
  <div className="apple-glossy-card rounded-[20px] md:rounded-[22px] p-4 sm:p-5.5 space-y-4">
    <Skeleton className="aspect-[16/10] w-full rounded-[14px] bg-[#F5F5F7]" />
    <div className="flex justify-between items-center pt-1">
      <Skeleton className="h-3.5 w-36 bg-[#F5F5F7]" />
      <Skeleton className="h-4 w-7 rounded-full bg-[#F5F5F7]" />
    </div>
    <Skeleton className="h-6 w-3/4 rounded-lg bg-[#F5F5F7]" />
    <Skeleton className="h-4 w-full rounded-md bg-[#F5F5F7]" />
    <Skeleton className="h-4 w-2/3 rounded-md bg-[#F5F5F7]" />
    <div className="flex gap-1.5">
      <Skeleton className="h-6 w-16 rounded-full bg-[#F5F5F7]" />
      <Skeleton className="h-6 w-20 rounded-full bg-[#F5F5F7]" />
      <Skeleton className="h-6 w-14 rounded-full bg-[#F5F5F7]" />
    </div>
    <div className="flex justify-between items-center pt-3 border-t border-black/[0.06]">
      <Skeleton className="h-9 w-24 rounded-full bg-[#F5F5F7]" />
      <Skeleton className="h-9 w-28 rounded-full bg-[#F5F5F7]" />
    </div>
  </div>
);

export default Skeleton;
