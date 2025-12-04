import { StatusBar } from "react-native";
import SecondPage from "./components/SecondPage";

export default function App() {
  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <SecondPage />
    </>
  );
}
