import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  Page,
  Layout,
  Card,
  InlineStack,
  Button,
  Link,
  IndexTable,
  IndexFilters,
  useSetIndexFiltersMode,
  IndexFiltersMode,BlockStack,
  ButtonGroup,
  Modal,
  Toast,
  EmptyState,
  Badge,
} from "@shopify/polaris";
import { useAppBridge, useNavigate } from "@shopify/app-bridge-react";
import { AppContext } from "../../../components";
import { getSessionToken } from "@shopify/app-bridge-utils";
import axios from "axios";
import { SkeltonPageForTable } from "../../../components/global/SkeltonPage";
import { DeleteMajor, EditMajor } from "@shopify/polaris-icons";
import ReusableModal from "../../../components/global/ReusableModal";
import BreadCrumbs from "../../../components/BreadCrumbs";

const capitalize = (str) => {
  return str
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export default function Plans() {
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
  const [sellingPlans, setSellingPlans] = useState([]);
  const [sellingPlanId, setSellingPlanId] = useState("");

  const toggleErrorMsgActive = useCallback(() => setErrorToast((errorToast) => !errorToast), []);
  const toggleSuccessMsgActive = useCallback(() => setSuccessToast((successToast) => !successToast), []);

  const toastErrorMsg = errorToast ? <Toast content={toastMsg} error onDismiss={toggleErrorMsgActive} /> : null;

  const toastSuccessMsg = successToast ? <Toast content={toastMsg} onDismiss={toggleSuccessMsgActive} /> : null;

  useEffect(() => {
    if (selectedApp !== "Subscription") {
      setSelectedApp("Subscription");
    }
  }, [selectedApp]);

  const { mode, setMode } = useSetIndexFiltersMode();
  const onHandleCancel = () => {};
  const [queryValue, setQueryValue] = useState("");
  const [tableLoading, setTableLoading] = useState(false);

  const handleFiltersQueryChange = useCallback((value) => {
    setQueryValue(value);
    setToggleLoadData(true);
    setTableLoading(true);
  }, []);
  const toggleDeleteModal = useCallback((id) => {
    setDeleteModal((active) => !active);
    setSellingPlanId(id || "");
  }, []);

  const rowMarkup = sellingPlans?.map(({ id, internal_name, subscription_type }, index) => (
    <IndexTable.Row id={id} key={id} position={index}>
      <IndexTable.Cell>
        <Link onClick={() => navigate(`/subscription/selling-plans/${id}`)} monochrome removeUnderline>
          {internal_name}
        </Link>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <Badge tone={subscription_type === "Recurring" ? "success" : "attention"}>{subscription_type}</Badge>
      </IndexTable.Cell>
      <IndexTable.Cell>
        <InlineStack align="end">
          <ButtonGroup>
            <Button icon={EditMajor} onClick={() => navigate(`/subscription/selling-plans/${id}`)} />
            <Button icon={DeleteMajor} onClick={() => toggleDeleteModal(id)} />
          </ButtonGroup>
        </InlineStack>
      </IndexTable.Cell>
    </IndexTable.Row>
  ));

  const fetchSellingPlans = async () => {
    let sessionToken = await getSessionToken(appBridge);
    try {
      const response = await axios.get(`${apiUrl}all-selling-plans?search=${queryValue}`, {
        headers: {
          Authorization: `Bearer ${sessionToken}`,
        },
      });
      const { selling_plans } = response?.data;
      setSellingPlans(selling_plans || []);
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
      fetchSellingPlans();
    }
  }, [toggleLoadData, queryValue]);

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
      const response = await axios.get(`${apiUrl}delete-selling-plan/${sellingPlanId}`, {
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

  const pages = [
    { name: "Subscription", href: "/", current: false },
    { name: "Selling plans", href: "#", current: false },
  ];

  return (
    <>
       {/*<BreadCrumbs pages={pages} />*/}
      <ReusableModal
        title="Delete plan"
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
        <Page
          title="Selling plans"
          // subtitle={
            // <BlockStack style={{justifyContent:'start'}}>
            // <img style={{width:'10px'}} src={'/web/frontend/assets/userGuid.svg'} /> <Link url={'https://script-and-theory.gitbook.io/all-in-one-commerce-docs/subscription/selling-plans'}   removeUnderline={true} monochrome={'6d7175'}   external={'6d7175'} target={'_blank'}>User guide</Link>
            // </BlockStack>
          // }
          primaryAction={
            sellingPlans?.length && {
              content: "Create new plan",
              onAction: () => navigate("/subscription/selling-plans/new"),
            }
          }
        >
          <Layout>
            <Layout.Section>
              <Card padding={"0"}>
                <IndexFilters
                  loading={tableLoading}
                  queryValue={queryValue}
                  queryPlaceholder="Searching in title"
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
                  tabs={[]}
                  canCreateNewView={false}
                  filters={[]}
                  hideFilters
                  mode={mode}
                  setMode={setMode}
                />
                <IndexTable
                  resourceName={{
                    singular: "order",
                    plural: "orders",
                  }}
                  emptyState={
                    <Card padding={"1000"}>
                      <EmptyState
                        heading="Manage your selling plans"
                        action={{
                          content: "Create new plan",
                          onAction: () => navigate("/subscription/selling-plans/new"),
                        }}
                        image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                      >
                        <p>You currently have no selling plans, why not add one now?</p>
                      </EmptyState>
                    </Card>
                  }
                  itemCount={sellingPlans.length}
                  selectable={false}
                  headings={[
                    { title: "Plan title" },
                    { title: "Subscription type" },
                    { title: "Action", hidden: true },
                  ]}
                >
                  {rowMarkup}
                </IndexTable>
              </Card>
            </Layout.Section>
            <Layout.Section></Layout.Section>
          </Layout>
          {toastErrorMsg}
          {toastSuccessMsg}
        </Page>
      )}
    </>
  );
}
