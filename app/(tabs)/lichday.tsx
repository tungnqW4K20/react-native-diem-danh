// import { useAuth } from '@/components/ui/AuthContext';
// import { hocKyService } from '@/services/hocKyService';
// import { phanCongService } from '@/services/phanCongService';
// import { Ionicons } from '@expo/vector-icons';
// import { useRouter } from "expo-router";
// import React, { useEffect, useMemo, useState } from 'react';
// import {
//   ActivityIndicator,
//   FlatList,
//   LayoutAnimation,
//   Platform,
//   SafeAreaView,
//   ScrollView,
//   StatusBar,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   UIManager,
//   View
// } from 'react-native';

// // Bật animation cho Android
// if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
//   UIManager.setLayoutAnimationEnabledExperimental(true);
// }

// // =================================================================
// // 1. CÁC ĐỊNH NGHĨA KIỂU DỮ LIỆU & HẰNG SỐ
// // =================================================================

// type ScheduleStatus = 'PAST' | 'HAPPENING' | 'FUTURE';

// type PhanCong = {
//   id: string;
//   hocky: string;
//   thu: string;      // Mon, Tue...
//   ngay: string;     // DD/MM/YYYY
//   tenMon: string;
//   tenLop: string;
//   thoiGian: string; // HH:mm - HH:mm
//   phong: string;
//   lop_hanhchinh_id: string;
//   lophocphan_id: string;
//   ten_lophocphan: string;
//   // Các trường hỗ trợ tính toán logic
//   startDateTime: Date;
//   endDateTime: Date;
// };

// type HocKy = {
//   id: string;
//   name: string;
// };

// type SubjectGroup = {
//   tenMon: string;
//   schedules: PhanCong[];
// };

// const COLORS = {
//   primary: '#3B5998',
//   background: '#F0F2F5',
//   white: '#FFFFFF',
//   text: '#333333',
//   lightGray: '#A0A0A0',
//   cardShadow: '#000',
//   divider: '#E9EBF2',
//   success: '#28a745',     // Màu xanh lá cho trạng thái đang diễn ra
//   successBg: '#e6f4ea',   // Nền xanh nhạt
//   successBorder: '#1e7e34'
// };

// // Hàm lấy ngày cụ thể trong tuần hiện tại dựa trên thứ (Mon, Tue...)
// // Mục đích: Để so sánh giờ thực tế chính xác
// const getDateOfCurrentWeek = (dayStr: string): Date => {
//   const daysMap: { [key: string]: number } = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
//   const targetDayIndex = daysMap[dayStr] ?? 1; // Mặc định là thứ 2 nếu lỗi

//   const now = new Date();
//   const currentDayIndex = now.getDay();
//   const distance = targetDayIndex - currentDayIndex;

//   const targetDate = new Date(now);
//   targetDate.setDate(now.getDate() + distance);
//   return targetDate;
// };

// // =================================================================
// // 2. COMPONENT CHÍNH
// // =================================================================
// export default function LichDayDonGianScreen() {
//   const router = useRouter();
//   const { user } = useAuth();
  
//   // State
//   const [activeSemester, setActiveSemester] = useState<HocKy['id'] | undefined>();
//   const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
//   const [HOC_KY, setHOC_KY] = useState<HocKy[]>([]);
//   const [PHAN_CONG_DATA, setPHAN_CONG_DATA] = useState<PhanCong[]>([]);
//   const [loading, setLoading] = useState(false);

//   // 1. Lấy danh sách học kỳ
//   useEffect(() => {
//     const fetchHocKy = async () => {
//       try {
//         const res = await hocKyService.getAllHocKy();
//         if (res.success && res.data.length > 0) {
//           const mapped = res.data.map((item: any) => ({
//             id: item.hocky_id,
//             name: item.ten_hocky
//           }));
//           setHOC_KY(mapped);
//           setActiveSemester(mapped[0]?.id);
//         }
//       } catch (error) {
//         console.error("Lỗi lấy học kỳ:", error);
//       }
//     };
//     fetchHocKy();
//   }, []);

//   // 2. Lấy lịch giảng dạy theo học kỳ (từ BuoiHoc thực tế)
//   useEffect(() => {
//     if (!activeSemester || !user?.GiangVien?.giangvien_id) return;

//     const fetchData = async () => {
//       setLoading(true);
//       setExpandedSubject(null);
//       try {
//         const res = await phanCongService.getLichGiangDay(activeSemester);
//         console.log("📅 Lịch giảng dạy API response:", res);
        
//         if (!res.success || !Array.isArray(res.data)) {
//           setPHAN_CONG_DATA([]);
//           return;
//         }

//         const mapThu = (dateStr: string) => {
//           const date = new Date(dateStr);
//           const days = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
//           return days[date.getDay()];
//         };

//         const formatTime = (datetime: string) => {
//           const date = new Date(datetime);
//           return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
//         };

//         // Flatten: lấy tất cả BuoiHoc từ các LopHocPhan
//         const allClasses: any[] = [];
//         res.data.forEach((lhp: any) => {
//           if (lhp.DanhSachBuoiHoc && lhp.DanhSachBuoiHoc.length > 0) {
//             lhp.DanhSachBuoiHoc.forEach((buoi: any) => {
//               const startDateTime = new Date(buoi.batdau);
//               const endDateTime = new Date(buoi.ketthuc);
//               const dateString = startDateTime.toLocaleDateString('vi-VN');

//               allClasses.push({
//                 id: buoi.buoi_id,
//                 hocky: activeSemester,
//                 thu: mapThu(buoi.ngay),
//                 ngay: dateString,
//                 tenMon: lhp.MonHoc?.ten_mon ?? "Không rõ môn",
//                 tenLop: lhp.ten_lophocphan,
//                 ten_lophocphan: lhp.ten_lophocphan,
//                 thoiGian: `${formatTime(buoi.batdau)} - ${formatTime(buoi.ketthuc)}`,
//                 phong: lhp.phong ?? "Chưa có phòng",
//                 lop_hanhchinh_id: lhp.lop_hanhchinh_id,
//                 lophocphan_id: lhp.lophocphan_id,
//                 startDateTime,
//                 endDateTime
//               });
//             });
//           }
//         });

//         allClasses.sort((a, b) => a.startDateTime.getTime() - b.startDateTime.getTime());
//         setPHAN_CONG_DATA(allClasses);
//       } catch (error) {
//         console.error("Lỗi lấy lịch giảng dạy:", error);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, [activeSemester, user]);

//   // Nhóm các môn học lại
//   const subjectsBySemester = useMemo<SubjectGroup[]>(() => {
//     if (PHAN_CONG_DATA.length === 0) return [];
    
//     // Nhóm theo tên môn
//     const grouped = PHAN_CONG_DATA.reduce((acc, item) => {
//       if (!acc[item.tenMon]) acc[item.tenMon] = [];
//       acc[item.tenMon].push(item);
//       return acc;
//     }, {} as Record<string, PhanCong[]>);

//     return Object.keys(grouped).map(tenMon => ({
//       tenMon,
//       schedules: grouped[tenMon],
//     }));
//   }, [PHAN_CONG_DATA]);

//   // Toggle mở/đóng môn học
//   const handleToggleSubject = (tenMon: string) => {
//     LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
//     setExpandedSubject(prev => (prev === tenMon ? null : tenMon));
//   };

//   // Hàm xác định trạng thái (Quan trọng)
//   const getScheduleStatus = (schedule: PhanCong): ScheduleStatus => {
//     const now = new Date();
//     if (now > schedule.endDateTime) return 'PAST';
//     if (now >= schedule.startDateTime && now <= schedule.endDateTime) return 'HAPPENING';
//     return 'FUTURE';
//   };

//   // Render từng dòng chi tiết lịch
//   const renderScheduleDetail = (item: PhanCong) => {
//     const status = getScheduleStatus(item);

//     // Cấu hình hiển thị theo trạng thái
//     let rowStyle = {};
//     let textStyle = {};
//     let iconColor = COLORS.primary;
//     let isDisabled = false;
//     let statusText = null;

//     switch (status) {
//       case 'PAST':
//         rowStyle = styles.pastScheduleRow;
//         textStyle = styles.pastText;
//         iconColor = COLORS.lightGray;
//         isDisabled = true; // Không cho bấm
//         break;
//       case 'HAPPENING':
//         rowStyle = styles.happeningScheduleRow;
//         textStyle = styles.happeningText;
//         iconColor = COLORS.success;
//         statusText = "(Đang diễn ra)";
//         isDisabled = false; // Bấm được để điểm danh ngay
//         break;
//       case 'FUTURE':
//         isDisabled = false; // Vẫn cho bấm để xem thông tin
//         break;
//     }



//     return (
//       <TouchableOpacity
//         key={item.id}
//         disabled={isDisabled}
//         style={[styles.scheduleDetailRow, rowStyle]}
//         onPress={() =>
//           router.push({
//             pathname: "/chi-tiet-lop",
//             params: { lop_id: item.lophocphan_id, ten_lop: item.tenLop, lop_hanhchinh_id: item.lop_hanhchinh_id, },
//           })
//         }
//       >
//         <Ionicons 
//           name={status === 'HAPPENING' ? "radio-button-on" : "ellipse"} 
//           size={status === 'HAPPENING' ? 16 : 8} 
//           color={iconColor} 
//           style={styles.bulletPoint} 
//         />
        
//         <View style={{ flex: 1 }}>
//           <Text style={[styles.detailTextMain, textStyle]}>
//             {`${item.thu} (${item.ngay}) - Lớp ${item.tenLop} `}
//             {statusText && <Text style={{ color: COLORS.success, fontWeight: 'bold' }}>{statusText}</Text>}
//           </Text>
//           <Text style={[styles.detailTextSub, status === 'PAST' && styles.pastText]}>
//             {`${item.thoiGian}  |  Phòng ${item.phong}`}
//           </Text>
//         </View>

//         {!isDisabled && (
//           <Ionicons name="chevron-forward" size={18} color={iconColor} style={{ marginLeft: 5 }} />
//         )}
//       </TouchableOpacity>
//     );
//   };

//   return (
//     <SafeAreaView style={styles.safeArea}>
//       <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
//       <View style={styles.container}>
//         <Text style={styles.headerTitle}>Lịch Giảng Dạy</Text>
        
//         {/* Chọn Học Kỳ */}
//         <View style={{ height: 50 }}>
//           <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.semesterScrollView}>
//             {HOC_KY.map(semester => (
//               <TouchableOpacity
//                 key={semester.id}
//                 style={[styles.semesterButton, activeSemester === semester.id && styles.semesterButtonActive]}
//                 onPress={() => {
//                     setActiveSemester(semester.id);
//                     setExpandedSubject(null);
//                 }}
//               >
//                 <Text style={[styles.semesterText, activeSemester === semester.id && styles.semesterTextActive]}>
//                   {semester.name}
//                 </Text>
//               </TouchableOpacity>
//             ))}
//           </ScrollView>
//         </View>

//         {/* Danh sách lớp */}
//         {loading ? (
//           <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
//             <ActivityIndicator size="large" color={COLORS.primary} />
//             <Text style={{ marginTop: 10, color: COLORS.lightGray }}>Đang tải lịch...</Text>
//           </View>
//         ) : (
//           <FlatList<SubjectGroup>
//             data={subjectsBySemester}
//             keyExtractor={(item) => item.tenMon}
//             renderItem={({ item }) => {
//               const isExpanded = expandedSubject === item.tenMon;
//               return (
//                 <View style={styles.subjectCard}>
//                   <TouchableOpacity
//                     style={styles.subjectHeader}
//                     onPress={() => handleToggleSubject(item.tenMon)}
//                   >
//                     <View style={{ flex: 1 }}>
//                       <Text style={styles.subjectName}>{item.tenMon}</Text>
//                       <Text style={styles.classCount}>{item.schedules.length} buổi dạy</Text>
//                     </View>
//                     <Ionicons 
//                       name={isExpanded ? "chevron-up" : "chevron-down"} 
//                       size={24} 
//                       color={COLORS.primary} />
//                   </TouchableOpacity>

//                   {/* Chi tiết lịch */}
//                   {isExpanded && (
//                     <View style={styles.scheduleDetailContainer}>
//                       {item.schedules.map(renderScheduleDetail)}
//                     </View>
//                   )}
//                 </View>
//               );
//             }}
//             contentContainerStyle={{ paddingBottom: 20 }}
//             showsVerticalScrollIndicator={false}
//             ListEmptyComponent={
//               <View style={styles.emptyContainer}>
//                 <Ionicons name="calendar-outline" size={60} color={COLORS.lightGray} />
//                 <Text style={styles.emptyText}>Không có lịch giảng dạy trong học kỳ này</Text>
//               </View>
//             }
//           />
//         )}
//       </View>
//     </SafeAreaView>
//   );
// }

// // =================================================================
// // 3. STYLES
// // =================================================================
// const styles = StyleSheet.create({
//   safeArea: { flex: 1, backgroundColor: COLORS.background },
//   container: { flex: 1, paddingHorizontal: 20, marginTop: 30 },
//   headerTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.text, paddingTop: 20, paddingBottom: 15 },
  
//   semesterScrollView: { marginBottom: 15 },
//   semesterButton: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: COLORS.white, marginRight: 10, borderWidth: 1, borderColor: '#ddd' },
//   semesterButtonActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
//   semesterText: { color: COLORS.text, fontWeight: '500' },
//   semesterTextActive: { color: COLORS.white },
  
//   subjectCard: { 
//     backgroundColor: COLORS.white, 
//     borderRadius: 12, 
//     marginBottom: 15, 
//     elevation: 2, 
//     shadowColor: COLORS.cardShadow, 
//     shadowOffset: { width: 0, height: 2 }, 
//     shadowOpacity: 0.08, 
//     shadowRadius: 5,
//     overflow: 'hidden', 
//   },
//   subjectHeader: {
//     padding: 20,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   subjectName: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
//   classCount: { fontSize: 14, color: COLORS.lightGray, marginTop: 5 },
  
//   scheduleDetailContainer: {
//     borderTopWidth: 1,
//     borderTopColor: COLORS.divider,
//     paddingVertical: 5,
//     paddingHorizontal: 10, // Giảm padding ngoài để style happening tràn viền đẹp hơn
//   },
//   scheduleDetailRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 12,
//     paddingHorizontal: 10,
//     borderRadius: 8,
//     marginVertical: 2,
//   },
//   bulletPoint: {
//     marginRight: 12,
//   },
//   detailTextMain: {
//     fontSize: 15,
//     fontWeight: '600',
//     color: COLORS.text,
//     marginBottom: 2,
//   },
//   detailTextSub: {
//     fontSize: 14,
//     color: COLORS.lightGray,
//   },

//   // === Style cho Lịch Đã Qua (PAST) ===
//   pastScheduleRow: {
//     opacity: 0.5,
//   },
//   pastText: {
//     textDecorationLine: 'line-through',
//     color: COLORS.lightGray,
//   },

  
//   happeningScheduleRow: {
//     backgroundColor: COLORS.successBg,
//     borderLeftWidth: 4,
//     borderLeftColor: COLORS.successBorder,
//   },
//   happeningText: {
//     color: '#005500', 
//     fontWeight: '700',
//   },

//   emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 80 },
//   emptyText: { fontSize: 16, color: COLORS.lightGray, marginTop: 15, textAlign: 'center' },
// });
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  LayoutAnimation,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View
} from 'react-native';

// --- IMPORTS SERVICES & CONTEXT ---
import { useAuth } from '@/components/ui/AuthContext';
import { hocKyService } from '@/services/hocKyService';
import { phanCongService } from '@/services/phanCongService';

// Bật Animation cho Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// =================================================================
// 1. TYPE DEFINITIONS
// =================================================================

type ScheduleStatus = 'PAST' | 'HAPPENING' | 'FUTURE';

type PhanCong = {
  id: string;
  hocky: string;
  thu: string;
  ngay: string;     // Format hiển thị: DD/MM/YYYY
  tenMon: string;
  tenLop: string;
  thoiGian: string; // HH:mm - HH:mm
  phong: string;
  lop_hanhchinh_id: string;
  lophocphan_id: string;
  // Dùng để so sánh thời gian
  startDateTime: Date;
  endDateTime: Date;
};

type HocKy = {
  id: string;
  name: string;
};

type WeekOption = {
  id: number;       // 0: Tất cả, 1, 2, 3...
  label: string;    // "Tuần 1", "Tuần 2"
  detail: string;   // "(15/08 - 21/08)"
  startDate?: Date;
  endDate?: Date;
};

type SubjectGroup = {
  tenMon: string;
  schedules: PhanCong[];
};

const COLORS = {
  primary: '#3B5998',
  background: '#F0F2F5',
  white: '#FFFFFF',
  text: '#333333',
  lightGray: '#A0A0A0',
  cardShadow: '#000',
  divider: '#E9EBF2',
  success: '#28a745',
  successBg: '#e6f4ea',
  successBorder: '#1e7e34',
  activeWeekOption: '#F0F7FF',
  activeWeekText: '#3B5998'
};

// =================================================================
// 2. HELPER FUNCTIONS
// =================================================================

/**
 * Hàm sinh danh sách tuần từ ngày bắt đầu và kết thúc của học kỳ
 * 🔥 ĐÃ CẬP NHẬT: Luôn lấy ngày bắt đầu là THỨ 2
 */
const generateWeeks = (startStr: string, endStr: string): WeekOption[] => {
  if (!startStr || !endStr) return [];
  
  const weeks: WeekOption[] = [{ id: 0, label: "Tất cả các tuần", detail: "", startDate: undefined, endDate: undefined }];
  
  // 1. Parse ngày bắt đầu
  let current = new Date(startStr);
  current.setHours(0, 0, 0, 0);

  // 2. Điều chỉnh lùi về Thứ 2 gần nhất (Nếu ngày bắt đầu không phải Thứ 2)
  // getDay(): 0 (CN), 1 (T2) ... 6 (T7)
  const dayOfWeek = current.getDay();
  // Nếu là CN (0) -> lùi 6 ngày. Nếu là T3 (2) -> lùi 1 ngày. T2 (1) -> lùi 0.
  const distanceToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  current.setDate(current.getDate() - distanceToMonday);
  
  const end = new Date(endStr);
  end.setHours(23, 59, 59, 999);

  let weekCount = 1;

  // Lặp cho đến khi ngày bắt đầu của tuần vượt quá ngày kết thúc học kỳ
  while (current <= end) {
    // Tính ngày cuối tuần (Chủ nhật) = Thứ 2 + 6 ngày
    const weekEnd = new Date(current);
    weekEnd.setDate(current.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    // Format hiển thị DD/MM
    const startFmt = `${current.getDate().toString().padStart(2, '0')}/${(current.getMonth() + 1).toString().padStart(2, '0')}`;
    const endFmt = `${weekEnd.getDate().toString().padStart(2, '0')}/${(weekEnd.getMonth() + 1).toString().padStart(2, '0')}`;

    weeks.push({
      id: weekCount,
      label: `Tuần ${weekCount}`,
      detail: `(${startFmt} - ${endFmt})`,
      startDate: new Date(current), // Clone object date
      endDate: new Date(weekEnd)
    });

    // Tăng lên tuần tiếp theo (Cộng 7 ngày)
    current = new Date(current); 
    current.setDate(current.getDate() + 7);
    weekCount++;
  }
  return weeks;
};

// =================================================================
// 3. MAIN COMPONENT
// =================================================================

export default function LichDayDonGianScreen() {
  const router = useRouter();
  const { user } = useAuth();
  
  // --- STATE DỮ LIỆU ---
  const [HOC_KY, setHOC_KY] = useState<HocKy[]>([]);
  const [PHAN_CONG_DATA, setPHAN_CONG_DATA] = useState<PhanCong[]>([]);
  
  // --- STATE FILTER & UI ---
  const [activeSemester, setActiveSemester] = useState<string | undefined>();
  
  // Tuần
  const [weeks, setWeeks] = useState<WeekOption[]>([]);
  const [selectedWeek, setSelectedWeek] = useState<WeekOption | null>(null);
  const [isWeekModalVisible, setWeekModalVisible] = useState(false);

  // Accordion (Mở rộng môn học)
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  
  const [loading, setLoading] = useState(false);

  // 1. Fetch Danh sách Học Kỳ
  useEffect(() => {
    const fetchHocKy = async () => {
      try {
        const res = await hocKyService.getAllHocKy();
        if (res.success && res.data.length > 0) {
          const mapped = res.data.map((item: any) => ({
            id: item.hocky_id,
            name: item.ten_hocky
          }));
          setHOC_KY(mapped);
          setActiveSemester(mapped[0]?.id); // Mặc định chọn kỳ mới nhất
        }
      } catch (error) {
        console.error("Lỗi lấy học kỳ:", error);
      }
    };
    fetchHocKy();
  }, []);

  // 2. Fetch Lịch Giảng Dạy & Sinh Tuần
  useEffect(() => {
    if (!activeSemester || !user?.GiangVien?.giangvien_id) return;

    const fetchData = async () => {
      setLoading(true);
      setExpandedSubject(null);
      try {
        const res = await phanCongService.getLichGiangDay(activeSemester);
        
        if (!res.success || !Array.isArray(res.data)) {
          setPHAN_CONG_DATA([]);
          setWeeks([]);
          setSelectedWeek(null);
          return;
        }

        // --- A. XỬ LÝ DỮ LIỆU LỊCH ---
        const mapThu = (dateStr: string) => {
          const date = new Date(dateStr);
          const days = ["CN", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
          return days[date.getDay()];
        };

        const formatTime = (datetime: string) => {
          const date = new Date(datetime);
          return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
        };

        const allClasses: PhanCong[] = [];
        
        // Lấy thông tin ngày bắt đầu/kết thúc học kỳ từ API (lấy từ phần tử đầu tiên nếu có)
        let semesterStart = "";
        let semesterEnd = "";

        res.data.forEach((lhp: any) => {
          // Lưu lại thông tin học kỳ để sinh tuần
          if (!semesterStart && lhp.HocKy?.ngay_batdau) semesterStart = lhp.HocKy.ngay_batdau;
          if (!semesterEnd && lhp.HocKy?.ngay_ketthuc) semesterEnd = lhp.HocKy.ngay_ketthuc;

          if (lhp.DanhSachBuoiHoc && lhp.DanhSachBuoiHoc.length > 0) {
            lhp.DanhSachBuoiHoc.forEach((buoi: any) => {
              // Xử lý ngày giờ chuẩn
              const startIso = buoi.batdau ? buoi.batdau.replace(" ", "T") : `${buoi.ngay}T${lhp.gio_batdau}`;
              const endIso = buoi.ketthuc ? buoi.ketthuc.replace(" ", "T") : `${buoi.ngay}T${lhp.gio_ketthuc}`;
              
              const startDateTime = new Date(startIso);
              const endDateTime = new Date(endIso);

              allClasses.push({
                id: buoi.buoi_id,
                hocky: activeSemester,
                thu: mapThu(buoi.ngay),
                ngay: startDateTime.toLocaleDateString('vi-VN'),
                tenMon: lhp.MonHoc?.ten_mon ?? "Không rõ môn",
                tenLop: lhp.ten_lophocphan,
                thoiGian: `${formatTime(startIso)} - ${formatTime(endIso)}`,
                phong: lhp.phong ?? "Chưa xếp",
                lop_hanhchinh_id: lhp.lop_hanhchinh_id,
                lophocphan_id: lhp.lophocphan_id,
                startDateTime,
                endDateTime
              });
            });
          }
        });

        // Sắp xếp theo thời gian
        allClasses.sort((a, b) => a.startDateTime.getTime() - b.startDateTime.getTime());
        setPHAN_CONG_DATA(allClasses);

        // --- B. SINH DANH SÁCH TUẦN & AUTO SELECT ---
        if (semesterStart && semesterEnd) {
            const listWeeks = generateWeeks(semesterStart, semesterEnd);
            setWeeks(listWeeks);

            // Tìm tuần hiện tại
            const now = new Date();
            const currentWeek = listWeeks.find(w => 
                w.id !== 0 && w.startDate && w.endDate && 
                now >= w.startDate && now <= w.endDate
            );

            // Nếu tìm thấy tuần hiện tại thì chọn, không thì chọn "Tất cả" (hoặc tuần 1)
            setSelectedWeek(currentWeek || listWeeks[0]);
        } else {
            setWeeks([]);
            setSelectedWeek(null);
        }

      } catch (error) {
        console.error("Lỗi tải lịch:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeSemester, user]);

  // 3. Logic Filter & Group (useMemo)
  const groupedSchedule = useMemo<SubjectGroup[]>(() => {
    if (PHAN_CONG_DATA.length === 0) return [];

    // Bước 1: Lọc theo tuần được chọn
    let filtered = PHAN_CONG_DATA;
    if (selectedWeek && selectedWeek.id !== 0 && selectedWeek.startDate && selectedWeek.endDate) {
        const start = selectedWeek.startDate.getTime();
        const end = selectedWeek.endDate.getTime();
        
        filtered = PHAN_CONG_DATA.filter(item => {
            const time = item.startDateTime.getTime();
            return time >= start && time <= end;
        });
    }

    // Bước 2: Nhóm theo tên môn
    const groups: Record<string, PhanCong[]> = {};
    filtered.forEach(item => {
        if (!groups[item.tenMon]) groups[item.tenMon] = [];
        groups[item.tenMon].push(item);
    });

    return Object.keys(groups).map(key => ({
        tenMon: key,
        schedules: groups[key]
    }));
  }, [PHAN_CONG_DATA, selectedWeek]);

  // --- RENDERING ---

  const handleToggleSubject = (tenMon: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedSubject(prev => (prev === tenMon ? null : tenMon));
  };

  const getScheduleStatus = (schedule: PhanCong): ScheduleStatus => {
    const now = new Date();
    if (now > schedule.endDateTime) return 'PAST';
    if (now >= schedule.startDateTime && now <= schedule.endDateTime) return 'HAPPENING';
    return 'FUTURE';
  };

  const renderScheduleRow = (item: PhanCong) => {
    const status = getScheduleStatus(item);
    
    // Style config
    let containerStyle = {};
    let textStyle = {};
    let iconColor = COLORS.primary;
    let isDisabled = false;
    let statusLabel = null;

    switch (status) {
        case 'PAST':
            containerStyle = styles.pastRow;
            textStyle = styles.pastText;
            iconColor = COLORS.lightGray;
            isDisabled = true; 
            break;
        case 'HAPPENING':
            containerStyle = styles.happeningRow;
            iconColor = COLORS.success;
            statusLabel = <Text style={styles.happeningLabel}>● Đang diễn ra</Text>;
            break;
        case 'FUTURE':
            // Default styles
            break;
    }

    return (
        <TouchableOpacity
            key={item.id}
            style={[styles.scheduleRow, containerStyle]}
            disabled={isDisabled}
            onPress={() => router.push({
                pathname: "/chi-tiet-lop",
                params: { 
                    lop_id: item.lophocphan_id, 
                    ten_lop: item.tenLop, 
                    lop_hanhchinh_id: item.lop_hanhchinh_id 
                },
            })}
        >
            {/* Cột trái: Icon + Đường kẻ */}
            <View style={styles.timelineCol}>
                <Ionicons name={status === 'HAPPENING' ? "radio-button-on" : "ellipse"} size={14} color={iconColor} />
                <View style={[styles.timelineLine, { backgroundColor: iconColor === COLORS.lightGray ? '#eee' : '#ddd' }]} />
            </View>

            {/* Cột phải: Nội dung */}
            <View style={styles.contentCol}>
                <View style={styles.rowHeader}>
                    <Text style={[styles.dateText, textStyle]}>{item.thu}, {item.ngay}</Text>
                    {statusLabel}
                </View>
                
                <Text style={[styles.classNameText, textStyle]}>{item.tenLop}</Text>
                
                <View style={styles.infoRow}>
                    <Ionicons name="time-outline" size={14} color={COLORS.lightGray} />
                    <Text style={styles.infoText}>{item.thoiGian}</Text>
                    <Text style={styles.infoSeparator}>|</Text>
                    <Ionicons name="location-outline" size={14} color={COLORS.lightGray} />
                    <Text style={styles.infoText}>{item.phong}</Text>
                </View>
            </View>

            {!isDisabled && <Ionicons name="chevron-forward" size={18} color="#ccc" />}
        </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <View style={styles.container}>
        
        <Text style={styles.headerTitle}>Lịch Giảng Dạy</Text>

        {/* 1. THANH CHỌN HỌC KỲ (SCROLL NGANG) */}
        <View style={styles.semesterContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingRight: 20}}>
                {HOC_KY.map(hk => (
                    <TouchableOpacity
                        key={hk.id}
                        style={[styles.semesterChip, activeSemester === hk.id && styles.semesterChipActive]}
                        onPress={() => { setActiveSemester(hk.id); setExpandedSubject(null); }}
                    >
                        <Text style={[styles.semesterChipText, activeSemester === hk.id && styles.semesterChipTextActive]}>
                            {hk.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>

        {/* 2. NÚT CHỌN TUẦN (MODAL TRIGGER) */}
        <View style={styles.weekSelectContainer}>
            <TouchableOpacity 
                style={styles.weekSelectButton}
                onPress={() => setWeekModalVisible(true)}
                disabled={weeks.length === 0}
            >
                <View style={styles.weekIconBox}>
                    <Ionicons name="calendar" size={20} color={COLORS.primary} />
                </View>
                <View style={{flex: 1}}>
                    <Text style={styles.weekLabel}>Thời gian hiển thị</Text>
                    <Text style={styles.weekValue}>
                        {selectedWeek ? `${selectedWeek.label} ${selectedWeek.detail}` : "Đang tải dữ liệu..."}
                    </Text>
                </View>
                <Ionicons name="chevron-down" size={20} color={COLORS.lightGray} />
            </TouchableOpacity>
        </View>

        {/* 3. DANH SÁCH LỊCH (ACCORDION) */}
        {loading ? (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.loadingText}>Đang cập nhật lịch...</Text>
            </View>
        ) : (
            <FlatList
                data={groupedSchedule}
                keyExtractor={(item) => item.tenMon}
                renderItem={({ item }) => {
                    // Mặc định mở nếu đang filter tuần hoặc chỉ có 1 môn
                    const isExpanded = expandedSubject === item.tenMon || (selectedWeek?.id !== 0 && groupedSchedule.length <= 3);
                    
                    return (
                        <View style={styles.subjectCard}>
                            <TouchableOpacity 
                                style={styles.subjectHeader} 
                                onPress={() => handleToggleSubject(item.tenMon)}
                                activeOpacity={0.7}
                            >
                                <View style={{flex: 1}}>
                                    <Text style={styles.subjectTitle}>{item.tenMon}</Text>
                                    <Text style={styles.subjectSubtitle}>{item.schedules.length} buổi học</Text>
                                </View>
                                <Ionicons name={isExpanded ? "chevron-up" : "chevron-down"} size={22} color={COLORS.primary} />
                            </TouchableOpacity>
                            
                            {isExpanded && (
                                <View style={styles.scheduleList}>
                                    {item.schedules.map(renderScheduleRow)}
                                </View>
                            )}
                        </View>
                    );
                }}
                contentContainerStyle={{ paddingBottom: 20 }}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.centerContainer}>
                        <Ionicons name="calendar-clear-outline" size={60} color="#ddd" />
                        <Text style={styles.emptyText}>
                            {selectedWeek?.id !== 0 ? "Tuần này không có lịch dạy" : "Chưa có lịch dạy trong học kỳ này"}
                        </Text>
                    </View>
                }
            />
        )}

        {/* 4. MODAL CHỌN TUẦN */}
        <Modal
            animationType="slide"
            transparent={true}
            visible={isWeekModalVisible}
            onRequestClose={() => setWeekModalVisible(false)}
        >
            <TouchableOpacity 
                style={styles.modalOverlay} 
                activeOpacity={1} 
                onPress={() => setWeekModalVisible(false)}
            >
                <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Chọn tuần học</Text>
                        <TouchableOpacity onPress={() => setWeekModalVisible(false)}>
                            <Ionicons name="close-circle" size={28} color="#ddd" />
                        </TouchableOpacity>
                    </View>
                    
                    <FlatList
                        data={weeks}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <TouchableOpacity 
                                style={[
                                    styles.modalItem, 
                                    selectedWeek?.id === item.id && styles.modalItemActive
                                ]}
                                onPress={() => {
                                    setSelectedWeek(item);
                                    setWeekModalVisible(false);
                                }}
                            >
                                <Text style={[
                                    styles.modalItemText, 
                                    selectedWeek?.id === item.id && styles.modalItemTextActive
                                ]}>
                                    {item.label}
                                </Text>
                                <Text style={styles.modalItemDetail}>{item.detail}</Text>
                                {selectedWeek?.id === item.id && (
                                    <Ionicons name="checkmark-circle" size={22} color={COLORS.primary} />
                                )}
                            </TouchableOpacity>
                        )}
                        style={{ maxHeight: 400 }}
                    />
                </View>
            </TouchableOpacity>
        </Modal>

      </View>
    </SafeAreaView>
  );
}

// =================================================================
// 4. STYLES
// =================================================================
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, paddingHorizontal: 16 },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: COLORS.text, marginTop: 15, marginBottom: 15 },

  // Semester Chips
  semesterContainer: { marginBottom: 12 },
  semesterChip: {
    paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20,
    backgroundColor: COLORS.white, marginRight: 10, borderWidth: 1, borderColor: '#eee',
  },
  semesterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  semesterChipText: { fontSize: 13, color: COLORS.text, fontWeight: '500' },
  semesterChipTextActive: { color: COLORS.white },

  // Week Selector Button
  weekSelectContainer: { marginBottom: 15 },
  weekSelectButton: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white,
    padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E9EBF2',
    shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.03, shadowRadius: 2, elevation: 1
  },
  weekIconBox: { width: 36, height: 36, borderRadius: 8, backgroundColor: '#F0F7FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  weekLabel: { fontSize: 11, color: COLORS.lightGray, textTransform: 'uppercase', fontWeight: '600' },
  weekValue: { fontSize: 15, fontWeight: 'bold', color: COLORS.text, marginTop: 2 },

  // Subject Card
  subjectCard: {
    backgroundColor: COLORS.white, borderRadius: 12, marginBottom: 12,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2, overflow: 'hidden'
  },
  subjectHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, backgroundColor: '#fff'
  },
  subjectTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text },
  subjectSubtitle: { fontSize: 13, color: COLORS.lightGray, marginTop: 2 },
  
  // Schedule List inside Card
  scheduleList: { borderTopWidth: 1, borderTopColor: '#f0f0f0' },
  scheduleRow: { flexDirection: 'row', padding: 15 },
  pastRow: { opacity: 0.5 },
  happeningRow: { backgroundColor: COLORS.successBg },
  
  // Timeline visual
  timelineCol: { alignItems: 'center', marginRight: 12, width: 20 },
  timelineLine: { width: 1, flex: 1, backgroundColor: '#ddd', marginTop: 4 },
  
  contentCol: { flex: 1 },
  rowHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  dateText: { fontSize: 14, fontWeight: '600', color: '#555' },
  happeningLabel: { fontSize: 11, color: COLORS.success, fontWeight: 'bold' },
  
  classNameText: { fontSize: 15, fontWeight: 'bold', color: COLORS.text, marginBottom: 4 },
  pastText: { textDecorationLine: 'line-through', color: COLORS.lightGray },
  
  infoRow: { flexDirection: 'row', alignItems: 'center' },
  infoText: { fontSize: 13, color: COLORS.lightGray, marginLeft: 4 },
  infoSeparator: { marginHorizontal: 8, color: '#ddd' },

  // Empty & Loading
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
  loadingText: { marginTop: 10, color: COLORS.lightGray },
  emptyText: { marginTop: 15, color: COLORS.lightGray, fontSize: 15 },

  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 30, maxHeight: '70%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#eee' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  
  modalItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: '#f9f9f9' },
  modalItemActive: { backgroundColor: COLORS.activeWeekOption },
  modalItemText: { fontSize: 16, color: COLORS.text, fontWeight: '500', width: 90 },
  modalItemTextActive: { color: COLORS.activeWeekText, fontWeight: 'bold' },
  modalItemDetail: { fontSize: 14, color: '#888', flex: 1 },
});