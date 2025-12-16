import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface Lop {
  lop_id: string;
  ten_lop: string;
  nien_khoa: number;
  chuong_trinh: string;
}

const ITEMS_PER_PAGE = 8;

export default function DanhSachLopScreen() {
  const router = useRouter();

  const [list, setList] = useState<Lop[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    const fetchLopHoc = async () => {
      setIsLoading(true);
      setError(null);

      try {
        console.log("➡️ Fetching data from API...");
        const response = await fetch("http://localhost:3000/api/lop");
        console.log("Response status:", response.status);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        console.log("API result:", result);
        console.log("✅ Data length:", result.data?.length);
        console.log("📋 First item:", result.data?.[0]);

        if (result.success && Array.isArray(result.data)) {
          console.log("Setting list with data:", result.data);
          setList(result.data);
        } else {
          setError(result.message || "Lỗi không xác định từ server");
        }
      } catch (err: any) {
        console.error("❌ Lỗi lấy danh sách lớp:", err);
        setError(
          err.message || "Không thể kết nối đến máy chủ. Vui lòng thử lại sau."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchLopHoc();
  }, []);

  // Filter list theo search
  const filteredList = useMemo(() => {
    console.log("🔍 Computing filteredList. list:", list);
    console.log("🔍 list is array?", Array.isArray(list));
    console.log("🔍 list length:", list?.length);
    if (!Array.isArray(list)) return [];
    if (!searchQuery) return list;
    const lower = searchQuery.toLowerCase();
    return list.filter(
      (item) =>
        item.ten_lop.toLowerCase().includes(lower) ||
        item.nien_khoa.toString().includes(lower) ||
        item.chuong_trinh.toLowerCase().includes(lower)
    );
  }, [list, searchQuery]);

  console.log("📊 filteredList:", filteredList);
  console.log("📊 filteredList length:", filteredList.length);
  console.log("📊 currentPage:", currentPage);

  const totalPages = Math.ceil(filteredList.length / ITEMS_PER_PAGE);

  const paginatedData = useMemo(() => {
    console.log("📄 Computing paginatedData from filteredList:", filteredList);
    if (!Array.isArray(filteredList)) return [];
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    console.log("📄 Slicing from", start, "to", start + ITEMS_PER_PAGE);
    const result = filteredList.slice(start, start + ITEMS_PER_PAGE);
    console.log("📄 paginatedData result:", result);
    return result;
  }, [filteredList, currentPage]);

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const renderItem = ({ item }: { item: Lop }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push({ pathname: "/chi-tiet-lop", params: { lop_id: item.lop_id } })}
    >
      <View style={styles.cardIcon}>
        <Ionicons name="people-outline" size={28} color="#4A90E2" />
      </View>
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.ten_lop}</Text>
        <Text style={styles.cardSubtitle}>
          Niên khoá: {item.nien_khoa} - {item.chuong_trinh}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={24} color="#BDBDBD" />
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="cloud-offline-outline" size={60} color="#888" />
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.title}>Danh Sách Lớp Học</Text>
        <Text style={styles.subtitle}>Tìm kiếm và quản lý các lớp học</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm theo tên lớp, niên khoá, chương trình..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={(text) => {
            setSearchQuery(text);
            setCurrentPage(1);
          }}
        />
      </View>

      <FlatList
        data={paginatedData}
        renderItem={renderItem}
        keyExtractor={(item) => item.lop_id}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Không tìm thấy lớp học phù hợp.</Text>
          </View>
        }
      />

      {totalPages > 1 && (
        <View style={styles.paginationContainer}>
          <TouchableOpacity
            style={[styles.paginationButton, currentPage === 1 && styles.disabledButton]}
            disabled={currentPage === 1}
            onPress={handlePrevPage}
          >
            <Ionicons name="arrow-back" size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.paginationText}>
            Trang {currentPage} / {totalPages}
          </Text>
          <TouchableOpacity
            style={[styles.paginationButton, currentPage === totalPages && styles.disabledButton]}
            disabled={currentPage === totalPages}
            onPress={handleNextPage}
          >
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F0F2F5" },
  headerContainer: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1C1C1E" },
  subtitle: { fontSize: 16, color: "#6A6A6A", marginTop: 4 },
  searchContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 12, marginHorizontal: 20, marginVertical: 15, paddingHorizontal: 15, elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, height: 50, fontSize: 15, color: "#333" },
  card: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 12, padding: 15, marginHorizontal: 20, marginBottom: 12, elevation: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6 },
  cardIcon: { width: 50, height: 50, borderRadius: 25, backgroundColor: "#E7F0FD", justifyContent: "center", alignItems: "center", marginRight: 15 },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: "600", color: "#2C2C2E" },
  cardSubtitle: { fontSize: 14, color: "#8A8A8E", marginTop: 4 },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", marginTop: 50 },
  emptyText: { fontSize: 16, color: "#888" },
  paginationContainer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 40, paddingVertical: 15, borderTopWidth: 1, borderColor: "#E5E5E5", backgroundColor: "#fff" },
  paginationButton: { backgroundColor: "#4A90E2", padding: 10, borderRadius: 20 },
  disabledButton: { backgroundColor: "#BDBDBD" },
  paginationText: { fontSize: 16, fontWeight: "600", color: "#333" },
  centerContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F0F2F5", padding: 20 },
  loadingText: { marginTop: 10, fontSize: 16, color: "#666" },
  errorText: { marginTop: 15, fontSize: 16, color: "#D32F2F", textAlign: "center" },
});
