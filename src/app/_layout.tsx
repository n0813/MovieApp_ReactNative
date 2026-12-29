import '@/global.css';

import { Text, View } from 'react-native';

const RootLayout = () => {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-3xl font-bold text-blue-500 underline">
        Fernando Roberto Camarillo
      </Text>
    </View>
  );
};

export default RootLayout;
