// ai usage
import isotopeData from './isotopeData.json';

const formatAbundance = new Intl.NumberFormat('en-CA', {
    style: 'percent',
    maximumFractionDigits: 6,
});

const cellStyle = {
    padding: '10px 12px',
    borderBottom: '1px solid #64748b',
    textAlign: 'left',
    whiteSpace: 'nowrap',
};

export default function IsotopeInfo({ element }) {
    const isotopes = isotopeData.elements[element.number] ?? [];

    return (
        <section
            className="isotope-info"
            style={{
                margin: '20px 0',
                padding: '20px',
                border: '1px solid #94a3b8',
                borderRadius: '12px',
            }}
        >
            <h2>Isotopes of {element.name}</h2>
            <p>
                Isotopes have the same number of protons but different
                numbers of neutrons.
            </p>

            {isotopes.length === 0 ? (
                <p>No representative isotope data available.</p>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table
                        aria-label={`Representative isotopes of ${element.name}`}
                        style={{ width: '100%', borderCollapse: 'collapse' }}
                    >
                        <thead>
                            <tr>
                                <th scope="col" style={cellStyle}>Isotope</th>
                                <th scope="col" style={cellStyle}>Protons</th>
                                <th scope="col" style={cellStyle}>Neutrons</th>
                                <th scope="col" style={cellStyle}>Natural abundance</th>
                            </tr>
                        </thead>

                        <tbody>
                            {isotopes.map(({ massNumber, abundance }) => (
                                <tr key={massNumber}>
                                    <th scope="row" style={cellStyle}>
                                        {element.symbol}-{massNumber}
                                    </th>
                                    <td style={cellStyle}>{element.number}</td>
                                    <td style={cellStyle}>
                                        {massNumber - element.number}
                                    </td>
                                    <td style={cellStyle}>
                                        {abundance == null
                                            ? 'Not reported'
                                            : formatAbundance.format(abundance)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <p>
                Source:{' '}
                <a
                    href={isotopeData.sourceUrl}
                    target="_blank"                >
                    NIST
                </a>{' '}
                   Selected isotopes with approximate abundances
            </p>
        </section>
    );
}
