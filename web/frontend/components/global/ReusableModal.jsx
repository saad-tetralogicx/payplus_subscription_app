import { Button, Frame, Modal, TextContainer } from "@shopify/polaris";
import { useState, useCallback } from "react";

export default function ReusableModal({
  title, // Title of the modal
  active,
  footer, // Footer content
  children, // Content inside the modal
  primaryAction, // Primary action button config
  secondaryActions = [], // Secondary action buttons config
  onClose,
}) {
  return (
    <Modal
      size="fullScreen"
      open={active}
      onClose={onClose}
      title={title}
      noScroll
      footer={footer}
      primaryAction={{
        destructive: primaryAction?.destructive,
        content: primaryAction?.content,
        disabled: primaryAction?.disabled,
        loading: primaryAction?.loading,
        onAction: () => {
          if (primaryAction?.onAction) primaryAction.onAction();
        },
      }}
      secondaryActions={secondaryActions.map((action) => ({
        content: action.content,
        onAction: () => {
          if (action.onAction) action.onAction();
          onClose(); // Close modal after action
        },
      }))}
    >
      {children}
    </Modal>
  );
}
