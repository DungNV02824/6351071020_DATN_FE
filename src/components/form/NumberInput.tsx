import React from 'react';

type NumberCard = {
  value: string;
  description: string;
};

const number: NumberCard[] = [
  {
    value: '+98%',
    description: 'Độ chính xác trong nhận diện tổn thương trên phim X-quang',
  },
  {
    value: '15+',
    description: 'Tự động phân tích các góc đo sọ nghiêng (Cephalometric) theo tiêu chuẩn quốc tế.',
  },
  {
    value: '24/7',
    description: 'Trợ lý AI tư vấn bệnh lý và quy trình nha khoa mọi lúc, mọi nơi.',
  },
];

const NumberInput = () => {
  return (
    <section className='w-full'>
      <div className='mx-auto flex w-[65%] flex-wrap items-center justify-between gap-4 py-28'>
        {number.map((item, index) => (
          <div
            className='flex max-w-[190px] flex-col items-center justify-center text-center'
            key={index}
          >
            <h2 className='text-4xl font-[var(--font-gilroy)] font-semibold'>
              {item.value}
            </h2>
            <p className='text-sm font-[var(--font-gilroy)] text-gray-600'>
              {item.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default NumberInput;
