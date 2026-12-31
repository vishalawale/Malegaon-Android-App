
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';

import {TaxTabLayout} from '@shared/components';

import {
  colors,
  spacing,
  radius,
} from '@shared/theme';

type Props = {
  summary: any;
  demands: any[];
  years: any[];
  property?: any;
  renderApiData: (data: any) => React.ReactNode;
  onViewTax?: () => void;
  onReviseTax?: () => void;
};

const PropertyTaxAssessmentScreen = ({
  summary,
  demands = [],
  property,
  onViewTax,
  onReviseTax,
}: Props) => {
  const taxData = summary?.data ?? summary ?? {};

  const configurations = Array.isArray(taxData?.configurations)
    ? taxData.configurations
    : [];

  const approvedAnnualTotal = Number(
    taxData?.approvedAnnualTotal ?? 0,
  );

  // -----------------------------------------
  // HELPERS
  // -----------------------------------------

  const formatCurrency = (value: any) => {
    const amount = Number(value ?? 0);

    return `₹${amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatDate = (value: any) => {
    if (!value) {
      return '—';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return String(value);
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  const getValue = (
    item: any,
    keys: string[],
    fallback: any = null,
  ) => {
    if (!item) {
      return fallback;
    }

    for (const key of keys) {
      const value = item[key];

      if (
        value !== undefined &&
        value !== null &&
        value !== ''
      ) {
        return value;
      }
    }

    return fallback;
  };

  const isTrue = (value: any) =>
    value === true ||
    String(value).toLowerCase() === 'true';

  const InfoRow = ({
    label,
    value,
  }: {
    label: string;
    value: any;
  }) => (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>

      <Text style={styles.infoValue}>
        {String(value ?? '—')}
      </Text>
    </View>
  );

  const Section = ({
    title,
    children,
  }: {
    title: string;
    children: React.ReactNode;
  }) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );

  // -----------------------------------------
  // OPENING BALANCE AND ANNUAL DEMANDS
  // -----------------------------------------

  const openingBills = demands.filter(item => {
    const demandType = String(
      getValue(item, ['demandType', 'billType'], ''),
    ).toLowerCase();

    return demandType === 'opening';
  });

  const annualBills = demands.filter(item => {
    const demandType = String(
      getValue(item, ['demandType', 'billType'], ''),
    ).toLowerCase();

    return demandType !== 'opening';
  });

  const openingOutstanding = openingBills.reduce(
    (total, item) =>
      total +
      Number(
        getValue(
          item,
          ['outstandingAmount', 'approvedOutstanding'],
          0,
        ),
      ),
    0,
  );

  // -----------------------------------------
  // TAX STATUS
  // -----------------------------------------

  const approvedConfigurations = configurations.filter(
    (item: any) =>
      String(
        getValue(item, ['approvalStatus'], ''),
      ).toLowerCase() === 'approved' &&
      isTrue(getValue(item, ['isApplicable'], false)),
  );

  const taxStatus =
    approvedConfigurations.length > 0
      ? 'लागू (Current)'
      : 'लागू नाही (Not Applicable)';

  // -----------------------------------------
  // UI
  // -----------------------------------------

  return (
    <TaxTabLayout title="कर आकारणी (Tax Assessment)">

      {/* 1. PROPERTY INFORMATION */}

      <Section title="1 · मालमत्ता (Property)">

        <InfoRow
          label="मालमत्ता क्रमांक (Property Number)"
          value={getValue(property, ['propertyNumber'], '—')}
        />

        <InfoRow
          label="मालमत्तेचा प्रकार (Property Type)"
          value={getValue(property, ['propertyType'], '—')}
        />

        <InfoRow
          label="स्थिती (Status)"
          value={getValue(property, ['propertyStatus'], 'Active')}
        />

        <InfoRow
          label="पत्ता (Address)"
          value={getValue(
            property,
            ['propertyAddress', 'address', 'addressLine1'],
            '—',
          )}
        />

        <InfoRow
          label="क्षेत्रफळ (Sq. ft.)"
          value={getValue(
            property,
            ['areaSqFt', 'area'],
            '—',
          )}
        />

      </Section>

      {/* 2. TAX CONFIGURATION */}

      <Section title="2 · कर आकारणी (Tax Configuration)">

        <Text style={styles.mainTaxLabel}>
          मंजूर वार्षिक मालमत्ता कर (Approved annual Property Tax)
        </Text>

        <Text style={styles.mainTaxAmount}>
          {formatCurrency(approvedAnnualTotal)}
        </Text>

        <Text style={styles.taxStatusText}>
          कर स्थिती (Tax status) · {taxStatus}
        </Text>

        {/* <View style={styles.actionRow}>
          <Pressable
            style={styles.actionButton}
            onPress={onViewTax}
            disabled={!onViewTax}
          >
            <Text style={styles.actionButtonText}>
              कर पहा (View Tax)
            </Text>
          </Pressable>

          <Pressable
            style={styles.actionButton}
            onPress={onReviseTax}
            disabled={!onReviseTax}
          >
            <Text style={styles.actionButtonText}>
              कर सुधारणा (Revise Tax)
            </Text>
          </Pressable>
        </View> */}

        {configurations.length > 0 ? (
          configurations.map((item: any, index: number) => {
            const propertyNumber = getValue(
              property,
              ['propertyNumber'],
              '—',
            );

            const taxName = getValue(
              item,
              ['taxName', 'configurationName', 'name'],
              'मालमत्ता कर (Property Tax)',
            );

            const annualAmount = getValue(
              item,
              ['annualAmount'],
              0,
            );

            const effectiveFrom = getValue(
              item,
              ['effectiveFrom', 'effectiveDate'],
            );

            const effectiveTo = getValue(
              item,
              ['effectiveTo', 'expiryDate'],
            );

            const approvalStatus = getValue(
              item,
              ['approvalStatus'],
              'Pending',
            );

            const activeStatus = isTrue(
              getValue(item, ['isActive'], true),
            )
              ? 'सक्रिय (Active)'
              : 'निष्क्रिय (Inactive)';

            const applicable = isTrue(
              getValue(item, ['isApplicable'], false),
            );

            return (
              <View
                key={
                  item.propertyCitizenTaxId ??
                  item.id ??
                  index
                }
                style={styles.configurationCard}
              >
                <Text style={styles.configurationTitle}>
                  {propertyNumber} · {taxName}
                </Text>

                <Text style={styles.configurationAmount}>
                  सध्या लागू (Current) :{' '}
                  {formatCurrency(annualAmount)}
                </Text>

                <Text style={styles.configurationDate}>
                  {formatDate(effectiveFrom)}
                  {' – '}
                  {formatDate(effectiveTo)}
                </Text>

                <View style={styles.statusRow}>
                  <Text style={styles.approvalText}>
                    {approvalStatus}
                  </Text>

                  <Text style={styles.statusDot}> · </Text>

                  <Text style={styles.activeText}>
                    {activeStatus}
                  </Text>
                </View>

                {!applicable && (
                  <Text style={styles.notApplicableText}>
                    This tax configuration is not applicable.
                  </Text>
                )}
              </View>
            );
          })
        ) : (
          <Text style={styles.emptyText}>
            Tax configuration information not available.
          </Text>
        )}

      </Section>

      {/* 3. OPENING BALANCES */}

      <Section title="3 · प्रारंभिक थकबाकी (Opening balances · optional)">

        <View style={styles.openingBalanceRow}>
          <Text style={styles.openingBalanceLabel}>
            मंजूर शिल्लक (Approved outstanding)
          </Text>

          <Text style={styles.openingBalanceAmount}>
            {formatCurrency(openingOutstanding)}
          </Text>
        </View>

        {openingBills.length > 0 ? (
          openingBills.map((item: any, index: number) => (
            <View
              key={item.propertyTaxBillId ?? index}
              style={styles.demandCard}
            >
              <InfoRow
                label="Financial Year"
                value={getValue(
                  item,
                  ['financialYear', 'yearName'],
                  '—',
                )}
              />

              <InfoRow
                label="Outstanding Amount"
                value={formatCurrency(
                  getValue(item, ['outstandingAmount'], 0),
                )}
              />

              <InfoRow
                label="Bill Status"
                value={getValue(item, ['billStatus'], '—')}
              />
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>
            Opening balance information not available.
          </Text>
        )}

      </Section>

      {/* 4. ANNUAL DEMAND */}

      <Section title="4 · वार्षिक मागणी (Annual Demand)">

        {annualBills.length > 0 ? (
          annualBills.map((item: any, index: number) => {
            const year = getValue(
              item,
              ['financialYear', 'yearName'],
              `Demand ${index + 1}`,
            );

            const status = getValue(
              item,
              ['billStatus'],
              '—',
            );

            const approvedArrears = getValue(
              item,
              [
                'approvedArrears',
                'arrearsAmount',
                'arrears',
              ],
              0,
            );

            const approvedDemand = getValue(
              item,
              [
                'approvedAnnualDemand',
                'approvedDemand',
                'approvedAmount',
                'taxAmount',
                'totalAmount',
              ],
              0,
            );

            const dueDate = getValue(
              item,
              ['dueDate'],
              null,
            );

            const totalOutstanding = getValue(
              item,
              [
                'totalOutstanding',
                'outstandingAmount',
              ],
              0,
            );

            return (
              <View
                key={item.propertyTaxBillId ?? index}
                style={styles.annualDemandCard}
              >
                <Text style={styles.demandTitle}>
                  {year} · मंजूर ({status})
                </Text>

                <InfoRow
                  label="मंजूर थकबाकी (Approved arrears)"
                  value={formatCurrency(approvedArrears)}
                />

                <InfoRow
                  label="मंजूर वार्षिक मागणी (Approved demand)"
                  value={formatCurrency(approvedDemand)}
                />

                <InfoRow
                  label="देय दिनांक (Due date)"
                  value={formatDate(dueDate)}
                />

                <View style={styles.totalOutstandingRow}>
                  <Text style={styles.totalOutstandingLabel}>
                    एकूण थकबाकी (Total outstanding)
                  </Text>

                  <Text style={styles.totalOutstandingValue}>
                    {formatCurrency(totalOutstanding)}
                  </Text>
                </View>
              </View>
            );
          })
        ) : (
          <Text style={styles.emptyText}>
            Annual demand information not available.
          </Text>
        )}

      </Section>

    </TaxTabLayout>
  );
};

export default PropertyTaxAssessmentScreen;

// ---------------------------------------------
// STYLES
// ---------------------------------------------

const styles = StyleSheet.create({
  section: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.header,
    marginBottom: spacing.md,
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: spacing.md,
  },

  infoLabel: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
  },

  infoValue: {
    flex: 1,
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
    textAlign: 'right',
  },

  mainTaxLabel: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '800',
    marginBottom: 5,
  },

  mainTaxAmount: {
    fontSize: 17,
    color: colors.textPrimary,
    fontWeight: '800',
    marginBottom: 5,
  },

  taxStatusText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },

  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: spacing.md,
  },

  actionButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 11,
    backgroundColor: colors.surface,
  },

  actionButtonText: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },

  configurationCard: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    marginTop: spacing.sm,
  },

  configurationTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },

  configurationAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },

  configurationDate: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },

  approvalText: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '600',
  },

  statusDot: {
    fontSize: 13,
    color: colors.textSecondary,
  },

  activeText: {
    fontSize: 13,
    color: colors.textPrimary,
  },

  notApplicableText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },

  openingBalanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },

  openingBalanceLabel: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
  },

  openingBalanceAmount: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '700',
  },

  demandCard: {
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    marginTop: spacing.sm,
  },

  annualDemandCard: {
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },

  demandTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },

  totalOutstandingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    marginTop: spacing.xs,
  },

  totalOutstandingLabel: {
    flex: 1,
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '700',
  },

  totalOutstandingValue: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '900',
  },

  emptyText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});
