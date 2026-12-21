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

export const SkillsBentoSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 md:gap-6">
    {[1, 2, 3, 4].map((i) => (
      <div
        key={i}
        className="bg-[#F5F5F7] border border-black/[0.04] rounded-[20px] md:rounded-[24px] p-[16px] md:p-[24px] space-y-4"
      >
        <div className="flex items-center gap-3 pb-3.5 border-b border-black/[0.06]">
          <Skeleton className="w-[34px] h-[34px] md:w-[40px] md:h-[40px] rounded-[10px] md:rounded-[12px] bg-white" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-4 w-48 bg-white" />
            <Skeleton className="h-3 w-64 hidden md:block bg-white" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-[10px] md:gap-[12px]">
          {[1, 2, 3, 4].map((chip) => (
            <Skeleton key={chip} className="h-[54px] md:h-[74px] w-full rounded-[12px] md:rounded-[14px] bg-white" />
          ))}
        </div>
      </div>
    ))}
  </div>
);

export const HeroSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
    <div className="lg:col-span-7 space-y-6">
      <Skeleton className="h-4 w-72" />
      <div className="space-y-2.5">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-4/5" />
      </div>
      <Skeleton className="h-20 w-full max-w-[605px]" />
      <div className="flex gap-3 pt-2">
        <Skeleton className="h-[44px] w-[174px] rounded-[8px]" />
        <Skeleton className="h-[44px] w-[138px] rounded-[8px]" />
      </div>
    </div>
    <div className="lg:col-span-5 flex justify-center lg:justify-end">
      <Skeleton className="w-full max-w-[360px] h-[344px] md:h-[374px] rounded-[10px]" />
    </div>
  </div>
);

export default Skeleton;
