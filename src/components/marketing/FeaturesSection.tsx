import React from 'react';
import { Button } from '@/components/ui/button';
import Star from '@/components/icons/star';

type FeatureCard = {
  title: string;
  description: string;
  linkText: string;
  isHighlight?: boolean;
  href?: string;
};

const features: FeatureCard[] = [
  {
    title: 'Chẩn đoán hình ảnh AI',
    description:
      'Tự động phân tích phim X-quang răng (Periapical, Panoramic) và phim sọ nghiêng (Cephalometric). Hỗ trợ phát hiện sâu răng, viêm quanh cuống và các bất thường cấu trúc hàm.',
    linkText: 'Tải ảnh chẩn đoán',
    href: './predict',
  },
  {
    title: 'Mô phỏng & Chỉnh nha',
    description:
      'Phân tích các thông số sọ nghiêng Ceph. Công cụ cho phép tùy chỉnh các góc độ xương và răng, giúp bác sĩ mô phỏng sự thay đổi khuôn mặt trước và sau khi chỉnh nha.',
    linkText: 'Phân tích phim Ceph',
    isHighlight: true,
    href: '/practice',
  },
  {
    title: 'Trợ lý tư vấn Nha khoa',
    description:
      'Chatbot thông minh được huấn luyện dựa trên kiến thức nha khoa chuyên sâu. Giải đáp thắc mắc về bệnh lý, quy trình điều trị và cách chăm sóc răng miệng sau can thiệp.',
    linkText: 'Tư vấn ngay',
    href: './chatbox',
  },
];

const FeaturesSection = () => {
  const handleChat = () => {
    // TODO: Implement chat functionality
  };

  return (
    <section className='w-full bg-[#f1fffc] px-6 py-32 text-center text-gray-800'>
      <div className='mx-auto w-[80%]'>
        <div className='mx-auto mb-12 flex w-1/2 flex-col items-center justify-center gap-2'>
          <Button
            onClick={handleChat}
            variant='gradient'
            size='lg'
            className='gap-2 border border-teal-700'
          >
            <Star />
            Chẩn đoán hình ảnh ngay
          </Button>
          <h2 className='mt-2 w-[70%] text-4xl leading-tight font-semibold'>
            Hệ Thống AI Chẩn Đoán Hình Ảnh & Tư Vấn Nha Khoa Chuyên Sâu
          </h2>
          <p className='w-[90%] text-sm leading-relaxed'>
            Ứng dụng trí tuệ nhân tạo giúp nâng cao chính xác trong chẩn đoán hình ảnh, tùy chỉnh mô phỏng kết quả chỉnh nha và giải đáp thắc mắc nha khoa tức thì.
          </p>
        </div>

        <div className='mt-12 grid grid-cols-1 gap-6 md:grid-cols-3'>
          {features.map((item, index) => (
            <div
              key={index}
              className={`flex flex-col rounded-2xl p-10 text-left shadow-sm transition-all duration-300 hover:-translate-y-4 ${item.isHighlight ? 'bg-[#2c7a7b] text-white' : 'bg-white'}`}
            >
              <div className='mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-cyan-400 to-green-400 text-xl'>
                <span>💬</span>
              </div>
              <h3
                className={`mb-3 w-[70%] text-lg font-semibold ${item.isHighlight ? 'text-white' : ''}`}
              >
                {item.title}
              </h3>
              <p
                className={`text-sm leading-relaxed ${item.isHighlight ? 'text-gray-100' : ''}`}
              >
                {item.description}
              </p>
              <a
                href={item.href}
                className={`mt-3 font-medium underline ${item.isHighlight ? 'text-white' : ''}`}
              >
                {item.linkText}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
