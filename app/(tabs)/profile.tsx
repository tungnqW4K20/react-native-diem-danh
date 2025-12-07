import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    Image,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

// =================================================================
// 1. CÁC ĐỊNH NGHĨA KIỂU VÀ DỮ LIỆU (KHÔNG THAY ĐỔI)
// =================================================================

type GiangVien = {
  hoTen: string;
  avatarUrl: string;
  email: string;
  soDienThoai: string;
  maGV: string;
  khoa: string;
  hocVi: string;
};

const COLORS = {
  primary: '#3B5998',
  background: '#F0F2F5',
  white: '#FFFFFF',
  text: '#333333',
  lightGray: '#A0A0A0',
  cardShadow: '#000',
  danger: '#D9534F',
  divider: '#E9EBF2', // Có thể dùng cho các đường kẻ tinh tế nếu cần
};

const GIANVIEN_DATA: GiangVien = {
  hoTen: 'Nguyễn Văn An',
  avatarUrl: 'https://thumbs.dreamstime.com/b/avatar-teacher-book-his-hands-d-style-adorable-cartoon-310669103.jpg',
  email: 'an.nguyen@university.edu.vn',
  soDienThoai: '0987 654 321',
  maGV: 'GV012345',
  khoa: 'Khoa Công nghệ thông tin',
  hocVi: 'Thạc sĩ',
};


// =================================================================
// 2. COMPONENT MÀN HÌNH THÔNG TIN CÁ NHÂN (ĐÃ CẢI TIẾN UI/UX)
// =================================================================

export default function ProfileScreen() {
  const router = useRouter();
  const handleLogout = () => {
    router.push('/login'); 
  };
  
  // Component con để render một dòng thông tin
  type InfoRowProps = {
    icon: React.ComponentProps<typeof Ionicons>['name'];
    label: string;
    value: string;
  };
  
  // Component này được giữ lại nhưng sẽ được sử dụng trong một bố cục Card mới
  const InfoRow = ({ icon, label, value }: InfoRowProps) => (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={24} color={COLORS.primary} style={styles.infoIcon} />
      <View style={styles.infoTextContainer}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );

  // Component cho các hành động như Đăng xuất
  type ActionRowProps = {
      icon: React.ComponentProps<typeof Ionicons>['name'];
      label: string;
      color: string;
      onPress: () => void;
  }

  const ActionRow = ({icon, label, color, onPress}: ActionRowProps) => (
    <TouchableOpacity style={styles.actionRow} onPress={onPress}>
        <Ionicons name={icon} size={24} color={color} style={styles.actionIcon} />
        <Text style={[styles.actionLabel, { color: color }]}>{label}</Text>
        <Ionicons name="chevron-forward-outline" size={22} color={COLORS.lightGray} />
    </TouchableOpacity>
  )

  // Component Card để nhóm các thông tin
  type InfoCardProps = {
      title: string;
      children: React.ReactNode;
  }
  const InfoCard = ({title, children}: InfoCardProps) => (
      <View style={styles.cardContainer}>
          <Text style={styles.cardTitle}>{title}</Text>
          <View style={styles.cardBody}>
              {children}
          </View>
      </View>
  )

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <ScrollView contentContainerStyle={styles.container}>
        
        {/* Phần Header với Avatar và Tên */}
        <View style={styles.profileHeader}>
          <Image source={{ uri: GIANVIEN_DATA.avatarUrl }} style={styles.avatar} />
          <Text style={styles.nameText}>{GIANVIEN_DATA.hoTen}</Text>
          <View style={styles.idBadge}>
            <Text style={styles.idBadgeText}>{GIANVIEN_DATA.maGV}</Text>
          </View>
        </View>

        {/* Nhóm thông tin liên lạc */}
        <InfoCard title="Thông tin liên lạc">
            <InfoRow icon="mail" label="Email" value={GIANVIEN_DATA.email} />
            <View style={styles.separator} />
            <InfoRow icon="call" label="Số điện thoại" value={GIANVIEN_DATA.soDienThoai} />
        </InfoCard>

        {/* Nhóm thông tin chuyên môn */}
        <InfoCard title="Thông tin chuyên môn">
            <InfoRow icon="business" label="Đơn vị công tác" value={GIANVIEN_DATA.khoa} />
            <View style={styles.separator} />
            <InfoRow icon="school" label="Học vị" value={GIANVIEN_DATA.hocVi} />
        </InfoCard>
        
        {/* Nhóm các hành động về tài khoản */}
        <InfoCard title="Tài khoản">
            <ActionRow 
                icon="log-out-outline" 
                label="Đăng xuất" 
                color={COLORS.danger}
                onPress={handleLogout}
            />
        </InfoCard>

      </ScrollView>
    </SafeAreaView>
  );
}

// =================================================================
// 3. TOÀN BỘ STYLES (ĐÃ ĐƯỢC THIẾT KẾ LẠI)
// =================================================================
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: COLORS.white,
    marginBottom: 15,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,

  },
  nameText: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  idBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 8,
  },
  idBadgeText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '500',
  },
  // Card styles
  cardContainer: {
    marginBottom: 20,
  },
  cardTitle:{
      fontSize: 16,
      fontWeight: '600',
      color: COLORS.lightGray,
      marginBottom: 10,
      paddingHorizontal: 10,
  },
  cardBody: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    overflow: 'hidden', // Quan trọng để bo góc các phần tử con
    elevation: 2,
    shadowColor: COLORS.cardShadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  // Info Row styles
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  infoIcon: {
    marginRight: 16,
  },
  infoTextContainer: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: COLORS.lightGray,
  },
  infoValue: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '500',
    marginTop: 2,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.background, // Dùng màu nền để tạo đường kẻ tinh tế
    marginHorizontal: 16,
  },
  // Action Row styles
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  actionIcon: {
    marginRight: 16,
  },
  actionLabel: {
    flex: 1,
    fontSize: 17,
    fontWeight: '500',
  },
});