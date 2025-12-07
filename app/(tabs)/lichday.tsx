import { hocKyService } from '@/services/hocKyService';
import { phanCongService } from '@/services/phanCongService';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  LayoutAnimation,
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

// Bật animation cho Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// =================================================================
// 1. CÁC ĐỊNH NGHĨA KIỂU DỮ LIỆU & HẰNG SỐ
// =================================================================

type ScheduleStatus = 'PAST' | 'HAPPENING' | 'FUTURE';

type PhanCong = {
  id: string;
  hocky: string;
  thu: string;      // Mon, Tue...
  ngay: string;     // DD/MM/YYYY
  tenMon: string;
  tenLop: string;
  thoiGian: string; // HH:mm - HH:mm
  phong: string;
  lop_hanhchinh_id: string;
  lophocphan_id: string;
  
  // Các trường hỗ trợ tính toán logic
  startDateTime: Date;
  endDateTime: Date;
};

type HocKy = {
  id: string;
  name: string;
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
  success: '#28a745',     // Màu xanh lá cho trạng thái đang diễn ra
  successBg: '#e6f4ea',   // Nền xanh nhạt
  successBorder: '#1e7e34'
};

// Hàm lấy ngày cụ thể trong tuần hiện tại dựa trên thứ (Mon, Tue...)
// Mục đích: Để so sánh giờ thực tế chính xác
const getDateOfCurrentWeek = (dayStr: string): Date => {
  const daysMap: { [key: string]: number } = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const targetDayIndex = daysMap[dayStr] ?? 1; // Mặc định là thứ 2 nếu lỗi

  const now = new Date();
  const currentDayIndex = now.getDay();
  const distance = targetDayIndex - currentDayIndex;

  const targetDate = new Date(now);
  targetDate.setDate(now.getDate() + distance);
  return targetDate;
};

// =================================================================
// 2. COMPONENT CHÍNH
// =================================================================
export default function LichDayDonGianScreen() {
  const router = useRouter();
  
  // State
  const [activeSemester, setActiveSemester] = useState<HocKy['id'] | undefined>();
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const [HOC_KY, setHOC_KY] = useState<HocKy[]>([]);
  const [PHAN_CONG_DATA, setPHAN_CONG_DATA] = useState<PhanCong[]>([]);
  const [loading, setLoading] = useState(false);

  // 1. Lấy danh sách học kỳ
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
          // Mặc định chọn học kỳ đầu tiên (hoặc học kỳ mới nhất tùy logic API trả về)
          setActiveSemester(mapped[0]?.id);
        }
      } catch (error) {
        console.error("Lỗi lấy học kỳ:", error);
      }
    };
    fetchHocKy();
  }, []);

  // 2. Lấy lịch giảng dạy khi chọn học kỳ
  useEffect(() => {
    if (!activeSemester) return;

    const fetchData = async () => {
      setLoading(true);
      setExpandedSubject(null); // Reset trạng thái mở rộng
      try {
        const res = await phanCongService.getLichGiangDay(activeSemester);
        console.log("res.data", res.data);
        if (!res.success) {
          setPHAN_CONG_DATA([]);
        } else {
          const mapThu = (thu: string) => {
            const map: any = { Mon: "Thứ Hai", Tue: "Thứ Ba", Wed: "Thứ Tư", Thu: "Thứ Năm", Fri: "Thứ Sáu", Sat: "Thứ Bảy", Sun: "Chủ Nhật" };
            return map[thu] || thu;
          };

          const formatTime = (t: string | null) => (t ? t.slice(0, 5) : "??:??");

          const mapped = res.data.map((item: any) => {
            // TÍNH TOÁN NGÀY GIỜ THỰC TẾ
            // Lưu ý: Đây là logic ánh xạ lịch vào tuần hiện tại để demo trạng thái Past/Future
            const dateObj = getDateOfCurrentWeek(item.thu);
            console.log("dateObj",dateObj);
            const dateString = dateObj.toLocaleDateString('vi-VN'); // DD/MM/YYYY
            console.log("dateString", dateString);
            // Tạo đối tượng Date đầy đủ cho Giờ Bắt Đầu
            const [startH, startM] = (item.gio_batdau || "00:00:00").split(':').map(Number);
            const startDateTime = new Date(dateObj);
            startDateTime.setHours(startH, startM, 0, 0);
            console.log("startDateTime", startDateTime);
            // Tạo đối tượng Date đầy đủ cho Giờ Kết Thúc
            const [endH, endM] = (item.gio_ketthuc || "00:00:00").split(':').map(Number);
            const endDateTime = new Date(dateObj);
            endDateTime.setHours(endH, endM, 0, 0);
            console.log("endDateTime",endDateTime);
            return {
              id: item.lophocphan_id ?? item.phancong_id,
              hocky: activeSemester,
              thu: mapThu(item.thu),
              ngay: dateString,
              tenMon: item.MonHoc?.ten_mon ?? "Không rõ môn",
              tenLop: item.LopHanhChinh?.ten_lop ?? "Chưa có lớp",
              thoiGian: `${formatTime(item.gio_batdau)} - ${formatTime(item.gio_ketthuc)}`,
              phong: item.phong ?? "Chưa có phòng",
              startDateTime: startDateTime,
              endDateTime: endDateTime
            };
          });
          console.log("mapped", mapped);
          // Sắp xếp lại lịch theo thứ tự thời gian (Ngày -> Giờ bắt đầu)
          mapped.sort((a: PhanCong, b: PhanCong) => a.startDateTime.getTime() - b.startDateTime.getTime());
          
          setPHAN_CONG_DATA(mapped);
        }
      } catch (error) {
        console.error("Lỗi lấy lịch:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeSemester]);

  // Nhóm các môn học lại
  const subjectsBySemester = useMemo<SubjectGroup[]>(() => {
    if (PHAN_CONG_DATA.length === 0) return [];
    
    // Nhóm theo tên môn
    const grouped = PHAN_CONG_DATA.reduce((acc, item) => {
      if (!acc[item.tenMon]) acc[item.tenMon] = [];
      acc[item.tenMon].push(item);
      return acc;
    }, {} as Record<string, PhanCong[]>);

    return Object.keys(grouped).map(tenMon => ({
      tenMon,
      schedules: grouped[tenMon],
    }));
  }, [PHAN_CONG_DATA]);

  // Toggle mở/đóng môn học
  const handleToggleSubject = (tenMon: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedSubject(prev => (prev === tenMon ? null : tenMon));
  };

  // Hàm xác định trạng thái (Quan trọng)
  const getScheduleStatus = (schedule: PhanCong): ScheduleStatus => {
    const now = new Date();
    if (now > schedule.endDateTime) return 'PAST';
    if (now >= schedule.startDateTime && now <= schedule.endDateTime) return 'HAPPENING';
    return 'FUTURE';
  };

  // Render từng dòng chi tiết lịch
  const renderScheduleDetail = (item: PhanCong) => {
    const status = getScheduleStatus(item);

    // Cấu hình hiển thị theo trạng thái
    let rowStyle = {};
    let textStyle = {};
    let iconColor = COLORS.primary;
    let isDisabled = false;
    let statusText = null;

    switch (status) {
      case 'PAST':
        rowStyle = styles.pastScheduleRow;
        textStyle = styles.pastText;
        iconColor = COLORS.lightGray;
        isDisabled = true; // Không cho bấm
        break;
      case 'HAPPENING':
        rowStyle = styles.happeningScheduleRow;
        textStyle = styles.happeningText;
        iconColor = COLORS.success;
        statusText = "(Đang diễn ra)";
        isDisabled = false; // Bấm được để điểm danh ngay
        break;
      case 'FUTURE':
        isDisabled = false; // Vẫn cho bấm để xem thông tin
        break;
    }



    return (
      <TouchableOpacity
        key={item.id}
        disabled={isDisabled}
        style={[styles.scheduleDetailRow, rowStyle]}
        onPress={() =>
          router.push({
            pathname: "/chi-tiet-lop",
            params: { lop_id: item.id, ten_lop: item.tenLop, lop_hanhchinh_id: item.lop_hanhchinh_id, },
          })
        }
      >
        <Ionicons 
          name={status === 'HAPPENING' ? "radio-button-on" : "ellipse"} 
          size={status === 'HAPPENING' ? 16 : 8} 
          color={iconColor} 
          style={styles.bulletPoint} 
        />
        
        <View style={{ flex: 1 }}>
          <Text style={[styles.detailTextMain, textStyle]}>
            {`${item.thu} (${item.ngay}) - Lớp ${item.tenLop} `}
            {statusText && <Text style={{ color: COLORS.success, fontWeight: 'bold' }}>{statusText}</Text>}
          </Text>
          <Text style={[styles.detailTextSub, status === 'PAST' && styles.pastText]}>
            {`${item.thoiGian}  |  Phòng ${item.phong}`}
          </Text>
        </View>

        {!isDisabled && (
          <Ionicons name="chevron-forward" size={18} color={iconColor} style={{ marginLeft: 5 }} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <View style={styles.container}>
        <Text style={styles.headerTitle}>Lịch Giảng Dạy</Text>
        
        {/* Chọn Học Kỳ */}
        <View style={{ height: 50 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.semesterScrollView}>
            {HOC_KY.map(semester => (
              <TouchableOpacity
                key={semester.id}
                style={[styles.semesterButton, activeSemester === semester.id && styles.semesterButtonActive]}
                onPress={() => {
                    setActiveSemester(semester.id);
                    setExpandedSubject(null);
                }}
              >
                <Text style={[styles.semesterText, activeSemester === semester.id && styles.semesterTextActive]}>
                  {semester.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Danh sách lớp */}
        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={{ marginTop: 10, color: COLORS.lightGray }}>Đang tải lịch...</Text>
          </View>
        ) : (
          <FlatList<SubjectGroup>
            data={subjectsBySemester}
            keyExtractor={(item) => item.tenMon}
            renderItem={({ item }) => {
              const isExpanded = expandedSubject === item.tenMon;
              return (
                <View style={styles.subjectCard}>
                  <TouchableOpacity
                    style={styles.subjectHeader}
                    onPress={() => handleToggleSubject(item.tenMon)}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.subjectName}>{item.tenMon}</Text>
                      <Text style={styles.classCount}>{item.schedules.length} buổi dạy</Text>
                    </View>
                    <Ionicons 
                      name={isExpanded ? "chevron-up" : "chevron-down"} 
                      size={24} 
                      color={COLORS.primary} />
                  </TouchableOpacity>

                  {/* Chi tiết lịch */}
                  {isExpanded && (
                    <View style={styles.scheduleDetailContainer}>
                      {item.schedules.map(renderScheduleDetail)}
                    </View>
                  )}
                </View>
              );
            }}
            ListEmptyComponent={() => (
              <View style={styles.emptyContainer}>
                <Ionicons name="calendar-outline" size={60} color={COLORS.lightGray} />
                <Text style={styles.emptyText}>Không có lịch dạy cho học kỳ này.</Text>
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

// =================================================================
// 3. STYLES
// =================================================================
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, paddingHorizontal: 20, marginTop: 30 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.text, paddingTop: 20, paddingBottom: 15 },
  
  semesterScrollView: { marginBottom: 15 },
  semesterButton: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, backgroundColor: COLORS.white, marginRight: 10, borderWidth: 1, borderColor: '#ddd' },
  semesterButtonActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  semesterText: { color: COLORS.text, fontWeight: '500' },
  semesterTextActive: { color: COLORS.white },
  
  subjectCard: { 
    backgroundColor: COLORS.white, 
    borderRadius: 12, 
    marginBottom: 15, 
    elevation: 2, 
    shadowColor: COLORS.cardShadow, 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.08, 
    shadowRadius: 5,
    overflow: 'hidden', 
  },
  subjectHeader: {
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subjectName: { fontSize: 18, fontWeight: 'bold', color: COLORS.text },
  classCount: { fontSize: 14, color: COLORS.lightGray, marginTop: 5 },
  
  scheduleDetailContainer: {
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    paddingVertical: 5,
    paddingHorizontal: 10, // Giảm padding ngoài để style happening tràn viền đẹp hơn
  },
  scheduleDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginVertical: 2,
  },
  bulletPoint: {
    marginRight: 12,
  },
  detailTextMain: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  detailTextSub: {
    fontSize: 14,
    color: COLORS.lightGray,
  },

  // === Style cho Lịch Đã Qua (PAST) ===
  pastScheduleRow: {
    opacity: 0.5,
  },
  pastText: {
    textDecorationLine: 'line-through',
    color: COLORS.lightGray,
  },

  
  happeningScheduleRow: {
    backgroundColor: COLORS.successBg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.successBorder,
  },
  happeningText: {
    color: '#005500', 
    fontWeight: '700',
  },

  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 80 },
  emptyText: { fontSize: 16, color: COLORS.lightGray, marginTop: 15, textAlign: 'center' },
});