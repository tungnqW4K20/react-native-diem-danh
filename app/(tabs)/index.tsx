import { phanCongService } from "@/services/phanCongService";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../components/ui/AuthContext";

const COLORS = {
  primary: "#3B5998",
  background: "#F0F2F5",
  white: "#FFFFFF",
  text: "#333333",
  lightGray: "#A0A0A0",
  cardShadow: "#000",
};

const DEFAULT_AVATAR = "https://thumbs.dreamstime.com/b/avatar-teacher-book-his-hands-d-style-adorable-cartoon-310669103.jpg";

const getVietnameseDay = (day: string) => {
  const days: { [key: string]: string } = {
      Mon: "Thứ Hai", Tue: "Thứ Ba", Wed: "Thứ Tư",
      Thu: "Thứ Năm", Fri: "Thứ Sáu", Sat: "Thứ Bảy", Sun: "Chủ Nhật"
  };
  return days[day] || day;
};

const getDayOfWeekAsNumber = (day: string): number => {
    const days: { [key: string]: number } = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return days[day] ?? -1;
};

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [rawSchedule, setRawSchedule] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.GiangVien.giangvien_id) return;

    const fetchSchedule = async () => {
      setLoading(true);
      try {
        const res = await phanCongService.getLichHomNay(
          user.GiangVien.giangvien_id
        );
        console.log("📅 API Response:", res);
        console.log("📅 Data length:", res.data?.length);
        if (res.success && Array.isArray(res.data)) {
          console.log("✅ Setting rawSchedule:", res.data);
          setRawSchedule(res.data);
        } else {
          console.log("❌ Invalid response format");
        }
      } catch (error) {
        console.error("Failed to fetch schedule:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, [user]);

  const { upcomingClass, nextClasses } = useMemo(() => {
    console.log("🔄 Processing rawSchedule:", rawSchedule);
    if (!rawSchedule || rawSchedule.length === 0) {
      console.log("⚠️ rawSchedule is empty");
      return { upcomingClass: null, nextClasses: [] };
    }

    const now = new Date();
    console.log("⏰ Current time:", now);

    // Chỉ xử lý các buổi học ĐÃ TẠO (có buoi_id)
    const validClasses = rawSchedule
      .filter((item) => {
        const hasData = item.buoi_id && item.batdau && item.ketthuc;
        console.log("🔍 Item check:", { 
          buoi_id: item.buoi_id, 
          batdau: item.batdau, 
          ketthuc: item.ketthuc,
          hasData 
        });
        return hasData;
      })
      .map((item) => {
        const classStartDate = new Date(item.batdau);
        const classEndDate = new Date(item.ketthuc);
        const lopHC = item.DanhSachLopHanhChinh?.[0]?.ten_lop;


        return {
          ...item,
          startDate: classStartDate,
          endDate: classEndDate,
          
        };
      })
      .filter((item) => {
        const isUpcoming = item.endDate > now;
        console.log("📊 Class:", item.MonHoc?.ten_mon, "End:", item.endDate, "Upcoming:", isUpcoming);
        return isUpcoming;
      })
      .sort((a, b) => a.startDate.getTime() - b.startDate.getTime());

    console.log("✅ Valid classes count:", validClasses.length);

    if (validClasses.length === 0) {
      return { upcomingClass: null, nextClasses: [] };
    }

    return {
      upcomingClass: validClasses[0],
      nextClasses: validClasses.slice(1),
    };

  }, [rawSchedule]);

  const handlePressToProfile = () => {
    router.push("/profile");
  };

  const handleStartAttendance = () => {
    if (!upcomingClass) return;

    router.push({
      pathname: "/chi-tiet-lop",
      params: {
        lop_id: upcomingClass.lophocphan_id,
        ten_lop: upcomingClass.MonHoc.ten_mon,
       
      },
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </SafeAreaView>
    );
  }
  console.log("Upcoming Class:", upcomingClass);
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <View style={styles.container}>
        {/* Header and Welcome Section - No change */}
        <View style={styles.header}>
          <Image source={{ uri: "https://e7.pngegg.com/pngimages/584/337/png-clipart-ho-chi-minh-city-university-of-technology-and-education-hung-yen-university-of-technology-and-education-ho-chi-minh-city-pedagogical-university-college-estudents-triangle-logo-thumbnail.png" }} style={styles.logo} />
          <View style={styles.headerIcons}>
            <TouchableOpacity>
              <Ionicons name="notifications-outline" size={28} color={COLORS.text} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePressToProfile}>
              <Image source={{ uri: DEFAULT_AVATAR }} style={styles.avatar} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>Chào mừng,</Text>
          <Text style={styles.teacherName}>
            {user?.GiangVien?.ho} {user?.GiangVien?.ten}
          </Text>
        </View>

        {/* Upcoming Class Section */}
        {upcomingClass ? (
          <View style={styles.upcomingCard}>
            <View style={styles.cardHeader}>
              <MaterialCommunityIcons name="clock" size={24} color={COLORS.primary} />
              <Text style={styles.upcomingTitle}>Lớp học sắp tới</Text>
            </View>
            <Text style={styles.upcomingCourseName}>
              {upcomingClass.MonHoc?.ten_mon || "Không xác định"} 
              {upcomingClass.Lop?.ten_lop ? ` (${upcomingClass.ten_lophocphan || "Không xác định"})` : ""}
            </Text>
            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
              <Text style={styles.infoText}>
                {upcomingClass.ngay 
                  ? new Date(upcomingClass.ngay).toLocaleDateString("vi-VN") 
                  : getVietnameseDay(upcomingClass.thu)}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="time-outline" size={20} color={COLORS.primary} />
              <Text style={styles.infoText}>
                {upcomingClass.batdau 
                  ? `${new Date(upcomingClass.batdau).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })} - ${new Date(upcomingClass.ketthuc).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}`
                  : `${upcomingClass.gio_batdau?.substring(0, 5) || "00:00"} - ${upcomingClass.gio_ketthuc?.substring(0, 5) || "00:00"}`}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={20} color={COLORS.primary} />
              <Text style={styles.infoText}>{upcomingClass.phong || "Chưa xác định"}</Text>
            </View>
            <TouchableOpacity style={styles.actionButton} onPress={handleStartAttendance}>
              <Text style={styles.actionButtonText}>Bắt đầu điểm danh</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.upcomingCard}>
             <Text style={styles.upcomingCourseName}>Không có lớp học nào sắp diễn ra.</Text>
          </View>
        )}

        {/* Next Classes Section */}
        <Text style={styles.sectionTitle}>Các lớp học tiếp theo</Text>
        <FlatList
          data={nextClasses}
          keyExtractor={(item, index) => item.buoi_id || `${item.lophocphan_id}-${index}`}
          ListEmptyComponent={
            <Text style={styles.emptyListText}>Không có lớp học nào khác.</Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.classItemCard}>
              <View style={styles.classItemContent}>
                <Text style={styles.classItemCourseName}>
                  {item.MonHoc?.ten_mon || "Không xác định"}
                </Text>
                <Text style={styles.classItemInfo}>
                  {item.ten_lophocphan || ""} | {" "}
                  {/* {item.ten_lophocphan} */}
                  {item.ngay 
                    ? new Date(item.ngay).toLocaleDateString("vi-VN") 
                    : getVietnameseDay(item.thu)} | {" "}
                  {item.batdau 
                    ? `${new Date(item.batdau).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })} - ${new Date(item.ketthuc).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}`
                    : `${item.gio_batdau?.substring(0, 5) || "00:00"} - ${item.gio_ketthuc?.substring(0, 5) || "00:00"}`} | {" "}
                  {item.phong || "Chưa xác định"}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={24} color={COLORS.lightGray} />
            </TouchableOpacity>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

// Styles không thay đổi
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, paddingHorizontal: 20, marginTop: 30 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 10, paddingBottom: 20 },
  logo: { width: 45, height: 45, resizeMode: "contain" },
  headerIcons: { flexDirection: "row", alignItems: "center", gap: 15 },
  avatar: { width: 40, height: 40, borderRadius: 20 },
  welcomeSection: { marginBottom: 25 },
  welcomeText: { fontSize: 22, color: COLORS.lightGray },
  teacherName: { fontSize: 28, fontWeight: "bold", color: COLORS.text },
  upcomingCard: { backgroundColor: COLORS.white, borderRadius: 15, padding: 20, marginBottom: 25, elevation: 4, shadowColor: COLORS.cardShadow, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 5 },
  cardHeader: { flexDirection: "row", alignItems: "center", marginBottom: 15 },
  upcomingTitle: { fontSize: 16, fontWeight: "600", color: COLORS.primary, marginLeft: 10 },
  upcomingCourseName: { fontSize: 22, fontWeight: "bold", color: COLORS.text, marginBottom: 15 },
  infoRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  infoText: { fontSize: 16, color: COLORS.text, marginLeft: 15 },
  actionButton: { backgroundColor: COLORS.primary, borderRadius: 10, paddingVertical: 15, alignItems: "center", marginTop: 10 },
  actionButtonText: { color: COLORS.white, fontSize: 16, fontWeight: "bold" },
  sectionTitle: { fontSize: 20, fontWeight: "bold", color: COLORS.text, marginBottom: 15 },
  classItemCard: { backgroundColor: COLORS.white, borderRadius: 10, padding: 15, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10, elevation: 2, shadowColor: COLORS.cardShadow, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
  classItemContent: { flex: 1, marginRight: 10 },
  classItemCourseName: { fontSize: 16, fontWeight: "600", color: COLORS.text },
  classItemInfo: { fontSize: 14, color: COLORS.lightGray, marginTop: 5 },
  emptyListText: { color: COLORS.lightGray, textAlign: 'center' }
});