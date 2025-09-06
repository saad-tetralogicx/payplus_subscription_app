import { Card, EmptyState, Page } from "@shopify/polaris";
import { useTranslation } from "react-i18next";
import { notFoundImage } from "../assets";

export default function NotFound() {
    const { t } = useTranslation();
    return (
        <Page>
            <Card>
                <EmptyState
                    heading={t("NotFound")}
                    image={notFoundImage}
                >
                    <p>{t("NotFound")}</p>
                </EmptyState>
            </Card>
        </Page>
    );
}
