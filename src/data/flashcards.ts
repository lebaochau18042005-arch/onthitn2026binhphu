export interface FlashcardData {
  id: string;
  front: string;
  back: string;
  category: string;
}

export const flashcards: FlashcardData[] = [
  {
    id: "fc1",
    front: "Hệ tọa độ địa lí trên đất liền của nước ta ở điểm cực Bắc nằm tại...",
    back: "Xã Lũng Cú, huyện Đồng Văn, tỉnh Hà Giang (vĩ độ 23°23'B).",
    category: "Địa lý Tự nhiên - Vị trí"
  },
  {
    id: "fc2",
    front: "Thủ phủ cà phê của Việt Nam là tỉnh nào?",
    back: "Tỉnh Đắk Lắk (nổi tiếng nhất ở thành phố Buôn Ma Thuột).",
    category: "Địa lý Kinh tế - Nông nghiệp"
  },
  {
    id: "fc3",
    front: "Đồng bằng nào có diện tích lớn nhất nước ta?",
    back: "Đồng bằng sông Cửu Long (khoảng 40.000 km²).",
    category: "Địa lý Tự nhiên - Địa hình"
  },
  {
    id: "fc4",
    front: "Đỉnh núi cao nhất Việt Nam là đỉnh nào, thuộc dãy núi nào?",
    back: "Đỉnh Phan Xi Păng (Fansipan) cao 3.143m, thuộc dãy Hoàng Liên Sơn.",
    category: "Địa lý Tự nhiên - Địa hình"
  },
  {
    id: "fc5",
    front: "Gió Tây ôn đới (gió Lào) hoạt động mạnh nhất ở khu vực nào?",
    back: "Khu vực Bắc Trung Bộ và sườn Đông dãy Trường Sơn.",
    category: "Địa lý Tự nhiên - Khí hậu"
  },
  {
    id: "fc6",
    front: "Ngành công nghiệp trọng điểm nào có tỉ trọng lớn nhất trong cơ cấu giá trị sản xuất công nghiệp nước ta hiện nay?",
    back: "Công nghiệp chế biến lương thực thực phẩm.",
    category: "Địa lý Kinh tế - Công nghiệp"
  },
  {
    id: "fc7",
    front: "Vùng kinh tế trọng điểm nào tập trung nhiều khu công nghiệp nhất nước ta?",
    back: "Vùng kinh tế trọng điểm phía Nam.",
    category: "Địa lý Kinh tế - Vùng"
  },
  {
    id: "fc8",
    front: "Trung tâm du lịch lớn nhất cả nước là?",
    back: "Hà Nội và TP. Hồ Chí Minh.",
    category: "Địa lý Kinh tế - Dịch vụ"
  },
  {
    id: "fc9",
    front: "Khoáng sản nào có trữ lượng và giá trị kinh tế lớn nhất ở thềm lục địa nước ta?",
    back: "Dầu mỏ và Khí tự nhiên.",
    category: "Địa lý Tự nhiên - Tài Nguyên"
  },
  {
    id: "fc10",
    front: "Quốc gia nào có đường biên giới trên đất liền dài nhất với Việt Nam?",
    back: "Lào (dài khoảng 2.100 km).",
    category: "Địa lý Tự nhiên - Biên giới"
  }
];
