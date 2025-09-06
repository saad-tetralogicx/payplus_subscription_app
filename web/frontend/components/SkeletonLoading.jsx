import {
    Layout,
    LegacyCard,
    SkeletonBodyText,
    SkeletonPage,
} from "@shopify/polaris";
import React from "react";

export default function SkeletonLoading() {
    return (
        <SkeletonPage backAction primaryAction>
            <Layout>
                <Layout.Section>
                    <LegacyCard>
                        <LegacyCard.Section>
                            <SkeletonBodyText lines={2} />
                        </LegacyCard.Section>
                        <LegacyCard.Section>
                            <SkeletonBodyText lines={2} />
                        </LegacyCard.Section>
                    </LegacyCard>
                    <LegacyCard>
                        <LegacyCard.Section>
                            <SkeletonBodyText lines={2} />
                        </LegacyCard.Section>
                        <LegacyCard.Section>
                            <SkeletonBodyText lines={2} />
                        </LegacyCard.Section>
                        <LegacyCard.Section>
                            <SkeletonBodyText lines={10} />
                        </LegacyCard.Section>
                    </LegacyCard>
                </Layout.Section>
            </Layout>
        </SkeletonPage>
    );
}
