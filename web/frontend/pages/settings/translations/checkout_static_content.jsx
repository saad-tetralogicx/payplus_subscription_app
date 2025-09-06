import { useAppBridge } from "@shopify/app-bridge-react";
import {
  BlockStack,
  Box,
  Card,
  DataTable,
  FormLayout,
  InlineStack,
  Layout, Link,
  Page,
  Text,
  TextField,
  Toast,
} from '@shopify/polaris'
import React, { useCallback, useContext, useEffect, useState } from "react";
import { AppContext } from "../../../components";
import { useNavigate } from "react-router-dom";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import BreadCrumbs from "../../../components/BreadCrumbs";

export default function CheckoutAddressBlocker() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, shop } = useContext(AppContext);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [translationData, setTranslationData] = useState([]);

  //   ------------------------------- TOAST MESSAGE -------------------------------

  const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
  const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

  const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;

  const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;

  //   ------------------------------- FETCH DATA -------------------------------

  const fetchTranslation = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}translation_detail/Dynamic content & Static content`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const data = response?.data?.translation_data;
      setTranslationData(data || []);
      setLoading(false);
      setToggleLoadData(false);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (toggleLoadData) {
      fetchTranslation();
    }
  }, [toggleLoadData]);

  //   ------------------------------- HANDLE CHANGE-------------------------------

  const handleTranslationChange = (id, newTranslation) => {
    setTranslationData((prevData) =>
      prevData?.map((item) => (item.id === id ? { ...item, translation: newTranslation } : item)),
    );
  };

  const handleClearButtonClick = (id) => {
    setTranslationData((prevData) => prevData?.map((item) => (item.id === id ? { ...item, translation: "" } : item)));
  };

  //   ------------------------------- DATATABLE ROW -------------------------------

  const rows = translationData?.map((item) => [
    item.phrase,
    <Box key={`${item.phrase}-original`} minWidth="200px">
      <TextField label="Default English" labelHidden disabled value={item.original} />
    </Box>,
    <Box key={`${item.phrase}-translation`} minWidth="275px">
      <TextField
        label="Translation"
        labelHidden
        value={item.translation}
        onChange={(value) => handleTranslationChange(item.id, value)}
        clearButton
        onClearButtonClick={() => handleClearButtonClick(item.id)}
      />
    </Box>,
  ]);

  //   ------------------------------- HANDLE SAVE -------------------------------

  const handleSave = async (btnLoading) => {
    setBtnLoading((prev) => {
      let toggleId;
      if (prev[btnLoading]) {
        toggleId = { [btnLoading]: false };
      } else {
        toggleId = { [btnLoading]: true };
      }
      return { ...toggleId };
    });
    try {
      let sessionToken = await getSessionToken(appBridge);

      const payload = {
        category: "Dynamic content & Static content",
        phrases: translationData?.map((item) => item.phrase),
        originals: translationData?.map((item) => item.original),
        translations: translationData?.map((item) => item.translation),
      };

      const response = await axios.post(`${apiUrl}translation-save`, payload, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      setSuccessToast(true);
      setToastMsg(response.data.message);
      setBtnLoading(false);
    } catch (error) {
      console.error("Error while saving:", error);
      setBtnLoading(false);
    }
  };

  const pages = [
    { name: "Checkout Blocks", href: "/blocks", current: false },
    { name: "Settings", href: "/settings", current: false },
    { name: "Translations", href: "/settings/translations", current: false },
    { name: "Dynamic content & Static content", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      <Page
        // // subtitle={
        //   // <BlockStack style={{justifyContent:'start'}}>
        //   //     <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/checkout-blocks/settings'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
        //   // </BlockStack>
        // {/*}*/}
        primaryAction={{
          content: "Save",
          loading: btnLoading["Save"],
          onAction: () => handleSave("Save"),
        }}
        title="Dynamic content & Static content"
      >
        <Layout>
          <Layout.Section variant="fullWidth">
            <Card>
              <BlockStack gap={"400"}>
                <InlineStack align="space-between" blockAlign="center">
                  <BlockStack>
                    <Text variant="headingMd">
                      {loading
                        ? "Translate content for blocks."
                        : "Translate content for dynamic content & static content blocks."}
                    </Text>
                    <Text tone="subdued">{`Please ensure any content contained in {{ brackets }} is not changed.`}</Text>
                  </BlockStack>
                </InlineStack>
                <BlockStack gap={"400"}>
                  {loading ? (
                    <BlockStack gap={"300"}>
                      <TextField labelHidden disabled value="" />
                      <TextField labelHidden disabled value="" />
                      <TextField labelHidden disabled value="" />
                      <TextField labelHidden disabled value="" />
                    </BlockStack>
                  ) : (
                    <Box borderColor="border" borderStyle="solid" borderWidth="025" borderRadius="200">
                      <DataTable
                        columnContentTypes={["text", "text", "text"]}
                        headings={["Phrase", "Default English", "Translation"]}
                        rows={rows}
                        verticalAlign="middle"
                      />
                    </Box>
                  )}
                </BlockStack>
              </BlockStack>
            </Card>
          </Layout.Section>
          <Layout.Section></Layout.Section>
        </Layout>
        {toastErrorMsg}
        {toastSuccessMsg}
      </Page>
    </>
  );
}
