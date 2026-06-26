import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface LogoProps {
  className?: string;
}

export function Logo({ className = '' }: LogoProps) {
  const router = useRouter();

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      <div className='flex items-center'>
        <Image
          src='/VDentalAI_logo.svg'
          alt='VDentalAI'
          width={400}
          height={400}
          priority
          className='h-7 w-auto cursor-pointer'
          onClick={() => router.push('/')}
        />
      </div>
    </div>
  );
}
