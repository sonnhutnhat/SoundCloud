import React, { useState, useEffect } from "react";
import { View, Text, Image, Pressable, TouchableOpacity, StyleSheet, SafeAreaView, Animated } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import { Entypo, Feather, Ionicons, AntDesign, FontAwesome } from "@expo/vector-icons";
import { useAudioPlayer } from 'expo-audio';  // ← Thay import này

// Define circleSize here
const circleSize = 12;

const SongMusic = ({ route }) => {
  const { album, song } = route.params;  // album và song từ params
  const navigation = useNavigation();

  const player = useAudioPlayer();  // Hook chính của expo-audio

  const [playing, setPlaying] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);

  // Cleanup khi component unmount
  useEffect(() => {
    return () => {
      player.unload();  // unload để giải phóng tài nguyên
    };
  }, [player]);

  // Load và play bài hát
  const PlaySong = async (path, index) => {
    try {
      // Nếu đang phát bài khác, unload trước
      if (player.loaded) {
        await player.unload();
      }

      // Load bài hát mới
      await player.load(path);  // path là URI từ SoundCloud hoặc local

      // Optional: set metadata cho lock screen / notification
      player.setMetadata({
        title: song.name || "Unknown Track",
        artist: song.artist || "Unknown Artist",
        artwork: song.image,  // URL hình ảnh nếu có
      });

      await player.play();
      setPlaying(true);
      setCurrentSongIndex(index);

      // Theo dõi progress
      player.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded) {
          setCurrentTime(status.positionMillis || 0);
          setTotalDuration(status.durationMillis || 0);
        }
      });
    } catch (error) {
      console.error("Error playing song:", error);
    }
  };

  // Toggle play/pause
  const togglePlayPause = async () => {
    if (player.loaded) {
      if (playing) {
        await player.pause();
      } else {
        await player.play();
      }
      setPlaying(!playing);
    }
  };

  const handleNextSong = () => {
    if (album?.songs && currentSongIndex + 1 < album.songs.length) {
      const nextIndex = currentSongIndex + 1;
      const nextSong = album.songs[nextIndex];
      setCurrentSongIndex(nextIndex);
      PlaySong(nextSong.path, nextIndex);
    }
  };

  const handlePreviousSong = () => {
    if (album?.songs && currentSongIndex > 0) {
      const prevIndex = currentSongIndex - 1;
      const prevSong = album.songs[prevIndex];
      setCurrentSongIndex(prevIndex);
      PlaySong(prevSong.path, prevIndex);
    }
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60000);
    const seconds = Math.floor((time % 60000) / 1000);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  // Your existing styles
  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    gradientContainer: {
      flex: 1,
    },
    mainContainer: {
      paddingHorizontal: 20,
      paddingTop: 20,
      flex: 1,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 50,
    },
    albumImage: {
      width: 350,
      height: 350,
      borderRadius: 180,
      alignSelf: "center",
      marginBottom: 50
    },
    infoContainer: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10
    },
    textContainer: {
      flex: 1,
    },
    title: {
      fontSize: 20,
      fontWeight: "bold",
      color: "white",
    },
    artist: {
      color: "#D3D3D3",
      marginTop: 1,
    },
    actions: {
      flexDirection: "row",
      gap: 4,
    },
    progressBarContainer: {
      marginVertical: 4,
    },
    progressBar: {
      width: "100%",
      height: 1,
      backgroundColor: "gray",
      borderRadius: 5,
      position: "relative",
    },
    progressIndicator: {
      position: "absolute",
      top: -5,
      width: circleSize,
      height: circleSize,
      borderRadius: circleSize / 2,
      backgroundColor: "white",
    },
    timeContainer: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 6
    },
    time: {
      fontSize: 14,
      color: "#D3D3D3",
    },
    controls: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginTop: 4,
    },
  });

  return (
    <View style={styles.container}>
      <LinearGradient colors={["#131624", "#040306"]} style={styles.gradientContainer}>
        <View style={styles.mainContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <AntDesign name="down" size={24} color="white" />
            </TouchableOpacity>
            <Entypo name="dots-three-vertical" size={24} color="white" />
          </View>

          <View style={styles.content}>
            <Image style={styles.albumImage} source={{ uri: song.image }} />

            <View style={styles.infoContainer}>
              <View style={styles.textContainer}>
                <Text style={styles.title}>{song.name}</Text>
                <Text style={styles.artist}>{song.artist}</Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity>
                  <AntDesign name="hearto" size={24} color="white" />
                </TouchableOpacity>
                <AntDesign name="sharealt" size={24} color="white" />
              </View>
            </View>

            <View style={styles.progressBarContainer}>
              <View style={styles.progressBar}>
                <View
                  style={{
                    ...styles.progressIndicator,
                    width: totalDuration > 0 ? `${(currentTime / totalDuration) * 100}%` : "0%",
                  }}
                />
              </View>
              <View style={styles.timeContainer}>
                <Text style={styles.time}>{formatTime(currentTime)}</Text>
                <Text style={styles.time}>{formatTime(totalDuration)}</Text>
              </View>
            </View>

            <View style={styles.controls}>
              <Pressable>
                <Entypo name="shuffle" size={26} color="white" />
              </Pressable>
              <Pressable onPress={handlePreviousSong}>
                <Ionicons name="play-skip-back" size={30} color="white" />
              </Pressable>
              <TouchableOpacity onPress={togglePlayPause}>
                {playing ? (
                  <AntDesign name="pausecircleo" size={60} color="white" />
                ) : (
                  <AntDesign name="playcircleo" size={60} color="white" />
                )}
              </TouchableOpacity>
              <Pressable onPress={handleNextSong}>
                <Ionicons name="play-skip-forward" size={30} color="white" />
              </Pressable>
              <Pressable>
                <Feather name="repeat" size={26} color="white" />
              </Pressable>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
};

export default SongMusic;