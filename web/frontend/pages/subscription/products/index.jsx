import { useAppBridge } from "@shopify/app-bridge-react";
import { getSessionToken } from "@shopify/app-bridge-utils";
import {
  Badge,
  BlockStack,
  Box,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  ChoiceList,
  EmptyState,Link,
  Icon,
  IndexFilters,
  IndexTable,
  InlineStack,
  Layout,
  Modal,
  Page,
  Scrollable,
  SkeletonThumbnail,
  Spinner,
  Text,
  TextField,
  Thumbnail,
  Toast,
  useIndexResourceState,
  useSetIndexFiltersMode,
} from "@shopify/polaris";
import { DeleteMajor, EditMajor, SearchMajor } from "@shopify/polaris-icons";
import React, { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../../../components";
import ReusableModal from "../../../components/global/ReusableModal";
import axios from "axios";
import { SkeltonPageForTable } from "../../../components/global/SkeltonPage";
import BreadCrumbs from "../../../components/BreadCrumbs";

export default function Products() {
  const navigate = useNavigate();
  const appBridge = useAppBridge();
  const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
  const [toggleLoadData, setToggleLoadData] = useState(true);
  const [loading, setLoading] = useState(true);
  const [btnLoading, setBtnLoading] = useState(false);
  const [errorToast, setErrorToast] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [deleteModal, setDeleteModal] = useState(false);
  const [sellingProducts, setSellingProducts] = useState([]);
  const [itemStrings, setItemStrings] = useState(["All", "Active", "Draft"]);
  const [modalSearch, setModalSearch] = useState("");
  const [modalLoading, setModalLoading] = useState(true);
  const [productsModal, setProductsModal] = useState(false);
  const [toggleLoadProducts, setToggleLoadProducts] = useState(false);
  const [modalProductsList, setModalProductsList] = useState([]);
  const [nextPageUrl, setNextPageUrl] = useState("");
  const [selectedProductId, setSelectedProductId] = useState([]);
  const [selected, setSelected] = useState(0);
  const [queryValue, setQueryValue] = useState("");
  const [sellingProductId, setSellingProductId] = useState("");
  const [tableLoading, setTableLoading] = useState(false);

  const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
  const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

  const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;

  const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const fetchAllSellingProducts = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(
        `${apiUrl}all-selling-products?search=${queryValue}&status=${selected == 0 ? "" : selected == 1 ? 1 : 0}`,
        {
          headers: {
            Authorization: `Bearer ${sessionToken}`,
          },
        },
      );
      const { selling_products } = response?.data;
      setSellingProducts(selling_products || []);
    } catch (error) {
      setLoading(false);
    } finally {
      setBtnLoading(false);
      setDeleteModal(false);
      setLoading(false);
      setToggleLoadData(false);
      setTableLoading(false);
    }
  };

  useEffect(() => {
    if (toggleLoadData) {
      fetchAllSellingProducts();
    }
  }, [toggleLoadData, queryValue, selected]);

  const fetchProductVariants = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}product-variants?search=${modalSearch}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { products } = response?.data;
      setModalProductsList(products?.data);
      setNextPageUrl(products?.next_page_url || "");
      setModalLoading(false);
      setToggleLoadProducts(false);
    } catch (error) {
      setModalLoading(false);
    } finally {
      setModalLoading(false);
    }
  };

  useEffect(() => {
    if (toggleLoadProducts) {
      fetchProductVariants();
    }
  }, [toggleLoadProducts, modalSearch]);

  const handleProductsModalOpen = useCallback(() => {
    setModalLoading(true);
    setProductsModal(true);
    setToggleLoadProducts(true);
  }, []);
  const handleProductsModalClose = useCallback(() => {
    setProductsModal(false);
    setModalLoading(false);
    setToggleLoadProducts(false);
    setModalSearch("");
  }, []);

  const handleModalSearchChange = useCallback((value) => {
    setModalLoading(true);
    setProductsModal(true);
    setModalSearch(value);
    setToggleLoadProducts(true);
  }, []);

  const handleParentCheckboxChange = (product) => {
    const productEntry = Number(selectedProductId) === Number(product.shopify_product_id);

    if (productEntry) {
      setSelectedProductId("");
    } else {
      setSelectedProductId(product.shopify_product_id);
    }
  };

  const handleScrollBottom = async () => {
    if (!nextPageUrl) return;
    let sessionToken = await getSessionToken(appBridge);

    try {
      const response = await axios.get(`${nextPageUrl}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { products } = response?.data;
      setModalProductsList((prevProducts) => [...prevProducts, ...products?.data]);
      setNextPageUrl(products?.next_page_url || "");
      setModalLoading(false);
      setToggleLoadProducts(false);
    } catch (error) {
      setModalLoading(false);
    } finally {
      setModalLoading(false);
    }
  };

  const tabs = itemStrings.map((item, index) => ({
    content: item,
    index,
    onAction: () => {},
    id: `${item}-${index}`,
    isLocked: index === 0,
  }));

  const { mode, setMode } = useSetIndexFiltersMode();
  const onHandleCancel = () => {};

  const handleFiltersQueryChange = useCallback((value) => {
    setQueryValue(value);
    setToggleLoadData(true);
    setTableLoading(true);
  }, []);

  const rowMarkup = sellingProducts?.map(({ id, product_id, has_product, has_selling_plans }, index) => {
    return (
      <IndexTable.Row id={product_id} key={product_id} position={index}>
        <IndexTable.Cell>
          <Thumbnail source={has_product?.image} alt={has_product?.title} />
        </IndexTable.Cell>
        <IndexTable.Cell>{has_product?.title}</IndexTable.Cell>
        <IndexTable.Cell>{window.SHOPCURRENCY || '$'}{has_product?.price}</IndexTable.Cell>
        <IndexTable.Cell>
          <Badge tone={has_product?.product_status == "active" ? "success" : "warning"}>
            {has_product?.product_status == "active" ? "Active" : "Draft"}
          </Badge>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <ButtonGroup>
            <Button
              size="medium"
              textAlign="center"
              icon={EditMajor}
              onClick={() => navigate(`/subscription/products/${product_id}`)}
            />
            <Button size="medium" textAlign="center" icon={DeleteMajor} onClick={() => toggleDeleteModal(id)} />
          </ButtonGroup>
        </IndexTable.Cell>
      </IndexTable.Row>
    );
  });

  const toggleDeleteModal = useCallback((id) => {
    setDeleteModal((active) => !active);
    setSellingProductId(id || "");
  }, []);

  const handleDelete = async (loadingKey) => {
    setBtnLoading((prev) => {
      let toggleId;
      if (prev[loadingKey]) {
        toggleId = { [loadingKey]: false };
      } else {
        toggleId = { [loadingKey]: true };
      }
      return { ...toggleId };
    });
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}delete-selling-product/${sellingProductId}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      if (response?.data?.status == "success") {
        setSuccessToast(true);
        setToastMsg(response?.data?.message);
      } else {
        setErrorToast(true);
        setToastMsg(response?.data?.message);
      }
    } catch (error) {
      setBtnLoading(false);
    } finally {
      setToggleLoadData(true);
    }
  };
  const emptyStateMarkup = (
    <EmptyState
      heading="Manage your products"
      action={{
        content: "Add product",
        onAction: handleProductsModalOpen,
      }}
      image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
    >
      <p>You currently have no products, why not add one now?</p>
    </EmptyState>
  );

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Selling products", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      {selectProducts(
        productsModal,
        handleProductsModalClose,
        selectedProductId,
        setProductsModal,
        modalSearch,
        handleModalSearchChange,
        handleScrollBottom,
        modalLoading,
        modalProductsList,
        handleParentCheckboxChange,
        navigate,
      )}

      <ReusableModal
        title="Delete product"
        active={deleteModal}
        onClose={toggleDeleteModal}
        primaryAction={{
          destructive: true,
          content: "Delete",
          loading: btnLoading["Delete"] || false,
          onAction: () => handleDelete("Delete"),
        }}
      >
        <Modal.Section>Are you sure you want delete?</Modal.Section>
      </ReusableModal>

      {loading ? (
        <SkeltonPageForTable />
      ) : (
        <Page title={"Selling Products"}
              // subtitle={
            //     <BlockStack style={{justifyContent:'start'}}>
            // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/selling-products'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
            //     </BlockStack>
            //   }
              primaryAction={{ content: "Add product", onAction: handleProductsModalOpen }}>
          <Card padding="0">
            <IndexFilters
              loading={tableLoading}
              queryValue={queryValue}
              queryPlaceholder="Searching in all"
              onQueryChange={handleFiltersQueryChange}
              onQueryClear={() => {
                setQueryValue("");
                setToggleLoadData(true);
                setTableLoading(true);
              }}
              cancelAction={{
                onAction: onHandleCancel,
                disabled: false,
                loading: false,
              }}
              tabs={tabs}
              selected={selected}
              onSelect={(selected) => {
                setTableLoading(true);
                setSelected(selected);
                setToggleLoadData(true);
              }}
              canCreateNewView={false}
              filters={[]}
              hideFilters
              mode={mode}
              setMode={setMode}
            />
            <IndexTable
              resourceName={{
                singular: "product",
                plural: "products",
              }}
              itemCount={sellingProducts?.length}
              selectable={false}
              emptyState={emptyStateMarkup}
              headings={[
                { title: "" },
                { title: "Product" },
                { title: "Price" },
                { title: "Status" },
                { title: "Action", hidden: true },
              ]}
            >
              {rowMarkup}
            </IndexTable>
          </Card>
          {toastErrorMsg}
          {toastSuccessMsg}
        </Page>
      )}
    </>
  );
}

function selectProducts(
  productsModal,
  handleProductsModalClose,
  selectedProductId,
  setProductsModal,
  modalSearch,
  handleModalSearchChange,
  handleScrollBottom,
  modalLoading,
  modalProductsList,
  handleParentCheckboxChange,
  navigate,
) {
  return (
    <ReusableModal
      title="Select products"
      active={productsModal}
      onClose={handleProductsModalClose}
      primaryAction={{
        content: "Add",
        disabled: !selectedProductId,
        onAction: () => {
          navigate(`/subscription/products/${selectedProductId}`);
          setProductsModal(false);
        },
      }}
    >
      <div className="ModalBodyWrapper flex flex-col h-full">
        <div className="SearchAreaWrapper py-3 px-4 sticky border-b border-solid border-[#ebebeb] bg-[#ffffff]">
          <TextField
            focused
            label="Search"
            labelHidden
            type="text"
            placeholder="Search products"
            value={modalSearch}
            prefix={<Icon source={SearchMajor} tone="base" />}
            onChange={(value) => handleModalSearchChange(value)}
            autoComplete="off"
          />
        </div>
        <div className="ResourceListContainer overflow-auto relative z-10">
          <Scrollable onScrolledToBottom={handleScrollBottom} shadow className="ScrollableContainer">
            {modalLoading ? (
              <div className="modal-loading flex justify-center items-center w-full p-4">
                <Spinner size="large" />
              </div>
            ) : !modalLoading && modalProductsList?.length > 0 ? (
              modalProductsList?.map((product, index) => {
                return (
                  <React.Fragment key={index}>
                    <div
                      className="ResourceItem flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
                      onClick={() => handleParentCheckboxChange(product)}
                    >
                      <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
                        <Checkbox
                          labelHidden
                          checked={Number(selectedProductId) === Number(product.shopify_product_id)}
                          onChange={() => handleParentCheckboxChange(product)}
                        />
                      </div>
                      <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
                        <BlockStack gap={"100"}>
                          <InlineStack align="space-between" gap={"0"}>
                            <InlineStack blockAlign="center" gap={"400"} wrap={false}>
                              {product?.image ? (
                                <Thumbnail size="small" source={product?.image || ""} alt={product?.title} />
                              ) : (
                                <SkeletonThumbnail size="small" />
                              )}
                              <Text as="span" variant="bodyMd" fontWeight="regular">
                                {product?.title}
                              </Text>
                            </InlineStack>
                            <InlineStack blockAlign="center" gap={"400"}>
                              <Box>
                                <Box minWidth="2000">
                                  <Text as="span" variant="bodyMd" alignment="end">
                                    {window.SHOPCURRENCY || '$'}{product?.variants[0]?.price.toFixed(2)}
                                  </Text>
                                </Box>
                              </Box>
                            </InlineStack>
                          </InlineStack>
                        </BlockStack>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })
            ) : (
              <Box padding={"400"}>
                <Text as="span" variant="bodyMd" tone="subdued">
                  No results found for "{modalSearch}"
                </Text>
              </Box>
            )}
          </Scrollable>
        </div>
      </div>
    </ReusableModal>
  );
}

// import { useAppBridge } from "@shopify/app-bridge-react";
// import { getSessionToken } from "@shopify/app-bridge-utils";
// import {
//   Badge,
//   BlockStack,
//   Box,
//   Button,
//   ButtonGroup,
//   Card,
//   Checkbox,
//   ChoiceList,
//   EmptyState,
//   Link,
//   Icon,
//   IndexFilters,
//   IndexTable,
//   InlineStack,
//   Layout,
//   Modal,
//   Page,
//   Scrollable,
//   SkeletonThumbnail,
//   Spinner,
//   Text,
//   TextField,
//   Thumbnail,
//   Toast,
//   useIndexResourceState,
//   useSetIndexFiltersMode,
// } from "@shopify/polaris";
// import { DeleteMajor, EditMajor, SearchMajor } from "@shopify/polaris-icons";
// import React, { useCallback, useContext, useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { AppContext } from "../../../components";
// import ReusableModal from "../../../components/global/ReusableModal";
// import axios from "axios";
// import { SkeltonPageForTable } from "../../../components/global/SkeltonPage";
// import BreadCrumbs from "../../../components/BreadCrumbs";

// export default function Products() {
//   const navigate = useNavigate();
//   const appBridge = useAppBridge();
//   const { apiUrl, selectedApp, setSelectedApp } = useContext(AppContext);
//   const [toggleLoadData, setToggleLoadData] = useState(true);
//   const [loading, setLoading] = useState(true);
//   const [btnLoading, setBtnLoading] = useState(false);
//   const [errorToast, setErrorToast] = useState(false);
//   const [successToast, setSuccessToast] = useState(false);
//   const [toastMsg, setToastMsg] = useState("");
//   const [deleteModal, setDeleteModal] = useState(false);
//   const [sellingProducts, setSellingProducts] = useState([]);
//   const [itemStrings, setItemStrings] = useState(["All", "Active", "Draft"]);
//   const [modalSearch, setModalSearch] = useState("");
//   const [modalLoading, setModalLoading] = useState(true);
//   const [productsModal, setProductsModal] = useState(false);
//   const [toggleLoadProducts, setToggleLoadProducts] = useState(false);
//   const [modalProductsList, setModalProductsList] = useState([]);
//   const [nextPageUrl, setNextPageUrl] = useState("");
//   const [selectedProductId, setSelectedProductId] = useState([]);
//   const [selected, setSelected] = useState(0);
//   const [queryValue, setQueryValue] = useState("");
//   const [sellingProductId, setSellingProductId] = useState("");
//   const [tableLoading, setTableLoading] = useState(false);

//   const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
//   const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

//   const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;
//   const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;

//   useEffect(() => {
//     if (selectedApp !== "Subscription") {
//       setSelectedApp("Subscription");
//     }
//   }, [selectedApp]);

//   const fetchAllSellingProducts = async () => {
//     let sessionToken = await getSessionToken(appBridge);
//     // Map selected tab to status value expected by the backend
//     const statusMap = {
//       0: "", // All
//       1: "active", // Active
//       2: "draft", // Draft
//     };
//     const status = statusMap[selected];

//     try {
//       const response = await axios.get(
//         `${apiUrl}all-selling-products?search=${queryValue}&status=${status}`,
//         {
//           headers: {
//             Authorization: `Bearer ${sessionToken}`,
//           },
//         }
//       );
//       const { selling_products } = response?.data;
//       setSellingProducts(selling_products || []);
//     } catch (error) {
//       setErrorToast(true);
//       setToastMsg("Failed to fetch products. Please try again.");
//       console.error("Error fetching products:", error);
//     } finally {
//       setBtnLoading(false);
//       setDeleteModal(false);
//       setLoading(false);
//       setToggleLoadData(false);
//       setTableLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (toggleLoadData) {
//       fetchAllSellingProducts();
//     }
//   }, [toggleLoadData, queryValue, selected]);

//   const fetchProductVariants = async () => {
//     let sessionToken = await getSessionToken(appBridge);
//     try {
//       const response = await axios.get(`${apiUrl}product-variants?search=${modalSearch}`, {
//         headers: {
//           Authorization: `Bearer ${sessionToken}`,
//         },
//       });
//       const { products } = response?.data;
//       setModalProductsList(products?.data);
//       setNextPageUrl(products?.next_page_url || "");
//       setModalLoading(false);
//       setToggleLoadProducts(false);
//     } catch (error) {
//       setModalLoading(false);
//       setErrorToast(true);
//       setToastMsg("Failed to fetch product variants.");
//     } finally {
//       setModalLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (toggleLoadProducts) {
//       fetchProductVariants();
//     }
//   }, [toggleLoadProducts, modalSearch]);

//   const handleProductsModalOpen = useCallback(() => {
//     setModalLoading(true);
//     setProductsModal(true);
//     setToggleLoadProducts(true);
//   }, []);

//   const handleProductsModalClose = useCallback(() => {
//     setProductsModal(false);
//     setModalLoading(false);
//     setToggleLoadProducts(false);
//     setModalSearch("");
//   }, []);

//   const handleModalSearchChange = useCallback((value) => {
//     setModalLoading(true);
//     setProductsModal(true);
//     setModalSearch(value);
//     setToggleLoadProducts(true);
//   }, []);

//   const handleParentCheckboxChange = (product) => {
//     const productEntry = Number(selectedProductId) === Number(product.shopify_product_id);
//     if (productEntry) {
//       setSelectedProductId("");
//     } else {
//       setSelectedProductId(product.shopify_product_id);
//     }
//   };

//   const handleScrollBottom = async () => {
//     if (!nextPageUrl) return;
//     let sessionToken = await getSessionToken(appBridge);

//     try {
//       const response = await axios.get(`${nextPageUrl}`, {
//         headers: {
//           Authorization: `Bearer ${sessionToken}`,
//         },
//       });
//       const { products } = response?.data;
//       setModalProductsList((prevProducts) => [...prevProducts, ...products?.data]);
//       setNextPageUrl(products?.next_page_url || "");
//       setModalLoading(false);
//       setToggleLoadProducts(false);
//     } catch (error) {
//       setModalLoading(false);
//       setErrorToast(true);
//       setToastMsg("Failed to load more products.");
//     } finally {
//       setModalLoading(false);
//     }
//   };

//   const tabs = itemStrings.map((item, index) => ({
//     content: item,
//     index,
//     onAction: () => { },
//     id: `${item}-${index}`,
//     isLocked: index === 0,
//   }));

//   const { mode, setMode } = useSetIndexFiltersMode();
//   const onHandleCancel = () => { };

//   const handleFiltersQueryChange = useCallback((value) => {
//     setQueryValue(value);
//     setToggleLoadData(true);
//     setTableLoading(true);
//   }, []);

//   const rowMarkup = sellingProducts?.map(({ id, product_id, has_product, has_selling_plans }, index) => {
//     return (
//       <IndexTable.Row id={product_id} key={product_id} position={index}>
//         <IndexTable.Cell>
//           <Thumbnail source={has_product?.image} alt={has_product?.title} />
//         </IndexTable.Cell>
//         <IndexTable.Cell>{has_product?.title}</IndexTable.Cell>
//         <IndexTable.Cell>{window.SHOPCURRENCY || "$"}{has_product?.price}</IndexTable.Cell>
//         <IndexTable.Cell>
//           <Badge tone={has_product?.product_status === "active" ? "success" : "warning"}>
//             {has_product?.product_status === "active" ? "Active" : "Draft"}
//           </Badge>
//         </IndexTable.Cell>
//         <IndexTable.Cell>
//           <ButtonGroup>
//             <Button
//               size="medium"
//               textAlign="center"
//               icon={EditMajor}
//               onClick={() => navigate(`/subscription/products/${product_id}`)}
//             />
//             <Button size="medium" textAlign="center" icon={DeleteMajor} onClick={() => toggleDeleteModal(id)} />
//           </ButtonGroup>
//         </IndexTable.Cell>
//       </IndexTable.Row>
//     );
//   });

//   const toggleDeleteModal = useCallback((id) => {
//     setDeleteModal((active) => !active);
//     setSellingProductId(id || "");
//   }, []);

//   const handleDelete = async (loadingKey) => {
//     setBtnLoading((prev) => {
//       let toggleId;
//       if (prev[loadingKey]) {
//         toggleId = { [loadingKey]: false };
//       } else {
//         toggleId = { [loadingKey]: true };
//       }
//       return { ...toggleId };
//     });
//     let sessionToken = await getSessionToken(appBridge);
//     try {
//       const response = await axios.get(`${apiUrl}delete-selling-product/${sellingProductId}`, {
//         headers: {
//           Authorization: `Bearer ${sessionToken}`,
//         },
//       });
//       if (response?.data?.status === "success") {
//         setSuccessToast(true);
//         setToastMsg(response?.data?.message);
//       } else {
//         setErrorToast(true);
//         setToastMsg(response?.data?.message);
//       }
//     } catch (error) {
//       setErrorToast(true);
//       setToastMsg("Failed to delete product.");
//     } finally {
//       setBtnLoading((prev) => ({
//         ...prev,
//         [loadingKey]: false,
//       }));
//       setToggleLoadData(true);
//     }
//   };

//   const emptyStateMarkup = (
//     <EmptyState
//       heading="Manage your products"
//       action={{
//         content: "Add product",
//         onAction: handleProductsModalOpen,
//       }}
//       image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
//     >
//       <p>You currently have no products, why not add one now?</p>
//     </EmptyState>
//   );

//   const pages = [
//     { name: "Subscription", href: "/", current: false },
//     { name: "Selling products", href: "#", current: false },
//   ];

//   return (
//     <>
//       {/*<BreadCrumbs pages={pages} />*/}
//       {selectProducts(
//         productsModal,
//         handleProductsModalClose,
//         selectedProductId,
//         setProductsModal,
//         modalSearch,
//         handleModalSearchChange,
//         handleScrollBottom,
//         modalLoading,
//         modalProductsList,
//         handleParentCheckboxChange,
//         navigate,
//       )}

//       <ReusableModal
//         title="Delete product"
//         active={deleteModal}
//         onClose={toggleDeleteModal}
//         primaryAction={{
//           destructive: true,
//           content: "Delete",
//           loading: btnLoading["Delete"] || false,
//           onAction: () => handleDelete("Delete"),
//         }}
//       >
//         <Modal.Section>Are you sure you want to delete?</Modal.Section>
//       </ReusableModal>

//       {loading ? (
//         <SkeltonPageForTable />
//       ) : (
//         <Page
//           title="Selling Products"
//           primaryAction={{ content: "Add product", onAction: handleProductsModalOpen }}
//         >
//           <Card padding="0">
//             <IndexFilters
//               loading={tableLoading}
//               queryValue={queryValue}
//               queryPlaceholder="Searching in all"
//               onQueryChange={handleFiltersQueryChange}
//               onQueryClear={() => {
//                 setQueryValue("");
//                 setToggleLoadData(true);
//                 setTableLoading(true);
//               }}
//               cancelAction={{
//                 onAction: onHandleCancel,
//                 disabled: false,
//                 loading: false,
//               }}
//               tabs={tabs}
//               selected={selected}
//               onSelect={(selected) => {
//                 setTableLoading(true);
//                 setSelected(selected);
//                 setToggleLoadData(true);
//               }}
//               canCreateNewView={false}
//               filters={[]}
//               hideFilters
//               mode={mode}
//               setMode={setMode}
//             />
//             <IndexTable
//               resourceName={{
//                 singular: "product",
//                 plural: "products",
//               }}
//               itemCount={sellingProducts?.length}
//               selectable={false}
//               emptyState={emptyStateMarkup}
//               headings={[
//                 { title: "" },
//                 { title: "Product" },
//                 { title: "Price" },
//                 { title: "Status" },
//                 { title: "Action", hidden: true },
//               ]}
//             >
//               {rowMarkup}
//             </IndexTable>
//           </Card>
//           {toastErrorMsg}
//           {toastSuccessMsg}
//         </Page>
//       )}
//     </>
//   );
// }

// function selectProducts(
//   productsModal,
//   handleProductsModalClose,
//   selectedProductId,
//   setProductsModal,
//   modalSearch,
//   handleModalSearchChange,
//   handleScrollBottom,
//   modalLoading,
//   modalProductsList,
//   handleParentCheckboxChange,
//   navigate,
// ) {
//   return (
//     <ReusableModal
//       title="Select products"
//       active={productsModal}
//       onClose={handleProductsModalClose}
//       primaryAction={{
//         content: "Add",
//         disabled: !selectedProductId,
//         onAction: () => {
//           navigate(`/subscription/products/${selectedProductId}`);
//           setProductsModal(false);
//         },
//       }}
//     >
//       <div className="ModalBodyWrapper flex flex-col h-full">
//         <div className="SearchAreaWrapper py-3 px-4 sticky border-b border-solid border-[#ebebeb] bg-[#ffffff]">
//           <TextField
//             focused
//             label="Search"
//             labelHidden
//             type="text"
//             placeholder="Search products"
//             value={modalSearch}
//             prefix={<Icon source={SearchMajor} tone="base" />}
//             onChange={(value) => handleModalSearchChange(value)}
//             autoComplete="off"
//           />
//         </div>
//         <div className="ResourceListContainer overflow-auto relative z-10">
//           <Scrollable onScrolledToBottom={handleScrollBottom} shadow className="ScrollableContainer">
//             {modalLoading ? (
//               <div className="modal-loading flex justify-center items-center w-full p-4">
//                 <Spinner size="large" />
//               </div>
//             ) : !modalLoading && modalProductsList?.length > 0 ? (
//               modalProductsList?.map((product, index) => {
//                 return (
//                   <React.Fragment key={index}>
//                     <div
//                       className="ResourceItem flex items-center py-2 px-4 cursor-pointer border-b border-solid border-[#ebebeb] bg-[#ffffff]"
//                       onClick={() => handleParentCheckboxChange(product)}
//                     >
//                       <div className="ResourceListCheckboxContainer flex mr-3 pointer-events-none min-w-[20px]">
//                         <Checkbox
//                           labelHidden
//                           checked={Number(selectedProductId) === Number(product.shopify_product_id)}
//                           onChange={() => handleParentCheckboxChange(product)}
//                         />
//                       </div>
//                       <div className="RendererContainer flex-grow flex-shrink-0 basis-[0%]">
//                         <BlockStack gap={"100"}>
//                           <InlineStack align="space-between" gap={"0"}>
//                             <InlineStack blockAlign="center" gap={"400"} wrap={false}>
//                               {product?.image ? (
//                                 <Thumbnail size="small" source={product?.image || ""} alt={product?.title} />
//                               ) : (
//                                 <SkeletonThumbnail size="small" />
//                               )}
//                               <Text as="span" variant="bodyMd" fontWeight="regular">
//                                 {product?.title}
//                               </Text>
//                             </InlineStack>
//                             <InlineStack blockAlign="center" gap={"400"}>
//                               <Box>
//                                 <Box minWidth="2000">
//                                   <Text as="span" variant="bodyMd" alignment="end">
//                                     {window.SHOPCURRENCY || "$"}{product?.variants[0]?.price.toFixed(2)}
//                                   </Text>
//                                 </Box>
//                               </Box>
//                             </InlineStack>
//                           </InlineStack>
//                         </BlockStack>
//                       </div>
//                     </div>
//                   </React.Fragment>
//                 );
//               })
//             ) : (
//               <Box padding={"400"}>
//                 <Text as="span" variant="bodyMd" tone="subdued">
//                   No results found for "{modalSearch}"
//                 </Text>
//               </Box>
//             )}
//           </Scrollable>
//         </div>
//       </div>
//     </ReusableModal>
//   );
// }